/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          canvas: "#F3F0E8",
          surface: "#FBF9F4",
          sunken: "#E9E5DA",
        },
        ink: {
          DEFAULT: "#1C2024",
          muted: "#5E6670",
          faint: "#8C949E",
        },
        rule: {
          subtle: "#CFC9BA",
          strong: "#1C2024",
        },
        teal: {
          DEFAULT: "#0E5A52",
          hover: "#0A453F",
          tint: "#DCE9E6",
        },
        sev: {
          critical: "#A12A2A",
          critbg: "#F7E8E8",
          high: "#C4621A",
          highbg: "#FCEFE6",
          medium: "#A88A12",
          medbg: "#FAF6E3",
          low: "#3F7D4E",
          lowbg: "#EBF4EE",
        },
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '2px',
        sm: '2px',
        md: '2px',
        lg: '2px',
        xl: '2px',
        '2xl': '2px',
        full: '2px',
      },
      boxShadow: {
        'hard-press': '2px 2px 0px #1C2024',
      },
      maxWidth: {
        'container': '1180px',
      },
    },
  },
  plugins: [],
};
