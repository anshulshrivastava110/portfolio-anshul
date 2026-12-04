/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // The site is now one page; keep the old page URLs working.
  async redirects() {
    return [
      ["about", "about"],
      ["experience", "experience"],
      ["projects", "work"],
      ["skills", "skills"],
      ["education", "education"],
      ["certifications", "education"],
      ["contact", "contact"],
      ["blog", "top"],
    ].map(([from, section]) => ({ source: `/${from}`, destination: `/#${section}`, permanent: true }))
  },
}

export default nextConfig
