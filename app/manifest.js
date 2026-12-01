export default function manifest() {
  return {
    name: "English Brain Challenge",
    short_name: "English Brain",
    description: "Learn English with short lessons, reading, and practice activities.",
    start_url: "/offline",
    scope: "/",
    display: "standalone",
    background_color: "#F8FAFC",
    theme_color: "#17365D",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any maskable" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
      { src: "/ebc-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" },
    ],
  };
}
