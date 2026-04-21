import type { NextConfig } from "next";

/**
 * Subpath on your main domain (e.g. aaronTheCrateHacker.com/age-song-selector).
 * Leave unset for local dev at `/`. On Vercel: set env `BASE_PATH=/age-song-selector`.
 */
const rawBase = process.env.BASE_PATH?.trim();
const basePath =
  rawBase && rawBase !== "/"
    ? rawBase.startsWith("/")
      ? rawBase.replace(/\/$/, "")
      : `/${rawBase.replace(/\/$/, "")}`
    : undefined;

const nextConfig: NextConfig = {
  ...(basePath ? { basePath } : {}),
};

export default nextConfig;
