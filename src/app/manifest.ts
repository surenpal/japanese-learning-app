import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Watashi No Nihongo",
    short_name: "Nihongo",
    description: "Learn Japanese one stop at a time.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#f1f4f7",
    theme_color: "#ffc81e",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
