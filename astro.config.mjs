import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import mdx from '@astrojs/mdx';
import basicSsl from "@vitejs/plugin-basic-ssl";
import tailwindcss from "@tailwindcss/vite";

import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://blog.hanjulcoding.com",
  // 예전 /update 링크 유지
  redirects: {
    "/update": "/posts",
    "/update/[...slug]": "/posts/[...slug]",
  },
  integrations: [react(), mdx(), sitemap()],
  vite: {
    plugins: [basicSsl(), tailwindcss()],
    server: {
      https: true,
    },
  },
});
