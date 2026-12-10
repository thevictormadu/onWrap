/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [{ source: "/2026", destination: "/", permanent: false }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
    ],
  },
};

export default nextConfig;
