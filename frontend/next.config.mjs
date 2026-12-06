/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  async headers() {
    return [
      {
        source: "/themes/:file*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=31536000",
          },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "zptrwdrgobouoriwsfoj.supabase.co",
        pathname: "/storage/v1/object/public/Images/**/**",
      },
      {
        protocol: "https",
        hostname: "media.valorant-api.com",
        pathname: "/agents/**",
      },
      {
        protocol: "https",
        hostname: "media.valorant-api.com",
        pathname: "/maps/**",
      },
      {
        protocol: "https",
        hostname: "img.icons8.com",
      },
    ],
  },
};

export default nextConfig;
