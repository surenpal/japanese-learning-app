import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Short addresses that lead to another page. Done here so that the browser gets a real redirect.
  async redirects() {
    return [
      { source: "/review", destination: "/flashcards", permanent: false },
      { source: "/story", destination: "/play#stories", permanent: false },
    ];
  },
  async headers() {
    // A recording's name changes with its text, so browsers can keep it and replays are instant.
    return [{ source: "/audio/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] }];
  },
};

export default nextConfig;
