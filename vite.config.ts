import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => {
  const fileEnv = loadEnv(mode, projectRoot, "");
  const apiKey =
    process.env.SHOPIFY_API_KEY ||
    process.env.VITE_SHOPIFY_API_KEY ||
    fileEnv.SHOPIFY_API_KEY ||
    fileEnv.VITE_SHOPIFY_API_KEY ||
    "";

  return {
    root: path.join(projectRoot, "src/admin"),
    envDir: projectRoot,
    define: {
      "import.meta.env.VITE_SHOPIFY_API_KEY": JSON.stringify(apiKey),
    },
    plugins: [
      react(),
      {
        name: "shopify-api-key",
        transformIndexHtml(html: string) {
          return html.replaceAll("%SHOPIFY_API_KEY%", apiKey);
        },
      },
    ],
    server: {
      port: 5173,
      allowedHosts: true,
      proxy: {
        "/api": {
          target: "http://127.0.0.1:3001",
          bypass(req) {
            const url = req.url ?? "";
            if (/\.[a-z0-9]+($|\?)/i.test(url)) return url;
          },
        },
        "/proxy": "http://127.0.0.1:3001",
      },
    },
    build: {
      outDir: "../../admin-dist",
      emptyOutDir: true,
    },
  };
});
