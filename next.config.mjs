/** @type {import('next').NextConfig} */
const config = {
  webpack(config, { dev }) {
    // Keep development compilation in memory on storage-constrained machines.
    if (dev) config.cache = false;
    return config;
  },
};
export default config;
