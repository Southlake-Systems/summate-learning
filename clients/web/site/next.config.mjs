/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  reactStrictMode: true,
  skipTrailingSlashRedirect: true,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 31536000,
  },
  async rewrites() {
    const api = process.env.INTERNAL_API_BASE ?? "http://127.0.0.1:8000";
    return [
      { source: "/go/apply/:path*", destination: `${api}/go/apply/:path*/` },
    ];
  },
  async redirects() {
    return [
      // One canonical host: the apex domain permanently redirects to www.
      {
        source: "/:path*",
        has: [{ type: "host", value: "summatelearning.com" }],
        destination: "https://www.summatelearning.com/:path*",
        permanent: true,
      },
      { source: "/team", destination: "/leadership", permanent: true },
      // /apply now goes through the tracked join-link redirect.
      {
        source: "/apply",
        destination: "/go/apply/ai-augmented-forward-deployed-engineer",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
