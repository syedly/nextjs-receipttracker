/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["mongoose", "bcryptjs"],
  },
  images: {
    domains: ["utfs.io", "uploadthing.com"],
  },
};
module.exports = nextConfig;
