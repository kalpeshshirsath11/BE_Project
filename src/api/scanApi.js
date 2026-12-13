const BASE_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

async function requestJson(url, options = {}) {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error(
      "Unable to reach the FastAPI analysis backend. Ensure the backend server is running on port 8000."
    );
  }

  let payload = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    payload = await response.json();
  } else {
    const text = await response.text();
    payload = text ? { detail: text } : null;
  }

  if (!response.ok) {
    const message =
      (payload && (payload.detail || payload.message || payload.error)) ||
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return payload;
}

/**
 * Fetch all recent scans from FastAPI backend.
 */
export async function getRecentScans() {
  return requestJson(`${BASE_URL}/scans`);
}

/**
 * Fetch scan metadata, pipeline state, and findings by ID.
 */
export async function getScanById(id) {
  return requestJson(`${BASE_URL}/scans/${encodeURIComponent(id)}`);
}

/**
 * Fetch findings list for a scan.
 */
export async function getFindings(scanId) {
  return requestJson(`${BASE_URL}/scans/${encodeURIComponent(scanId)}/findings`);
}

/**
 * Initiate a new scan (from GitHub URL or ZIP upload).
 */
export async function startScan({
  source,
  repo,
  file,
  languages = ["Python", "Java"],
}) {
  const selectedLanguages = languages.length > 0 ? languages : ["Python", "Java"];

  if (source === "github") {
    return requestJson(`${BASE_URL}/scans`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source: "github",
        repo,
        languages: selectedLanguages,
      }),
    });
  }

  if (!file) {
    throw new Error("A .zip archive file is required to launch a ZIP scan.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("languages", JSON.stringify(selectedLanguages));

  return requestJson(`${BASE_URL}/scans/upload`, {
    method: "POST",
    body: formData,
  });
}

/**
 * Cancel an ongoing scan.
 */
export async function cancelScan(id) {
  return requestJson(`${BASE_URL}/scans/${encodeURIComponent(id)}/cancel`, {
    method: "POST",
  });
}
