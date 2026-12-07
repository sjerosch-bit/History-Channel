import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MY BRAIN",
    short_name: "MY BRAIN",
    description: "Persönliches KI-Lernsystem für Oberstufe und Abitur",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f5f7",
    theme_color: "#5b5bd6",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
