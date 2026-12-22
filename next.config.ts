import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    // A recording's name changes with its text, so browsers can keep it and replays are instant.
    return [{ source: "/audio/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] }];
  },
};

export default nextConfig;
