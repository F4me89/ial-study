import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const apiPort = process.env.API_PORT ?? "3001";
// The iPad-only build (VITE_LOCAL=1) runs the app's server inside the page and is hosted as static files,
// for example on GitHub Pages under /<repository>/, which VITE_BASE sets.
const local = process.env.VITE_LOCAL === "1";
const base = (process.env.VITE_BASE ?? "/").replace(/\/?$/, "/");

/**
 * pdf.js loads standard fonts, image decoders (wasm) and character maps at run time. They are
 * served from /pdfjs/ in development and copied into the build.
 */
function pdfjsAssets(): Plugin {
  const base = here("./node_modules/pdfjs-dist");
  const dirs = ["standard_fonts", "wasm", "cmaps"];
  const types: Record<string, string> = { ".wasm": "application/wasm", ".js": "text/javascript", ".ttf": "font/ttf", ".pfb": "application/octet-stream", ".bcmap": "application/octet-stream" };
  return {
    name: "pdfjs-assets",
    configureServer(server) {
      server.middlewares.use("/pdfjs", (req, res, next) => {
        const rel = decodeURIComponent((req.url ?? "").split("?")[0]).replace(/^\/+/, "");
        const file = path.join(base, rel);
        if (!dirs.includes(rel.split("/")[0]) || !file.startsWith(base + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return next();
        res.setHeader("content-type", types[path.extname(file)] ?? "application/octet-stream");
        fs.createReadStream(file).pipe(res);
      });
    },
    generateBundle() {
      for (const dir of dirs) {
        for (const name of fs.readdirSync(path.join(base, dir))) {
          const full = path.join(base, dir, name);
          if (fs.statSync(full).isFile()) this.emitFile({ type: "asset", fileName: `pdfjs/${dir}/${name}`, source: fs.readFileSync(full) });
        }
      }
    },
  };
}

export default defineConfig({
  base,
  root: here("./src/client"),
  publicDir: here("./src/client/public"),
  resolve: {
    alias: { "@shared": here("./src/shared") },
  },
  plugins: [
    pdfjsAssets(),
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "auto",
      includeAssets: ["icon.svg", "apple-touch-icon.png"],
      manifest: {
        name: "IAL Study",
        short_name: "IAL Study",
        description: "Personal Pearson Edexcel International A Level learning platform",
        theme_color: "#1e293b",
        background_color: "#f8fafc",
        display: "standalone",
        orientation: "any",
        start_url: base,
        scope: base,
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          // The square icon keeps its mark inside the central safe zone, so it can be masked.
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
          { src: "icon.svg", sizes: "any", type: "image/svg+xml" },
        ],
      },
      workbox: {
        navigateFallback: `${base}index.html`,
        navigateFallbackDenylist: [/^\/api\//],
        // The iPad-only build also needs the SQLite engine (wasm) and the PDF export font offline.
        globPatterns: local ? ["**/*.{js,css,html,svg,png,woff2,mjs,wasm,ttf}"] : ["**/*.{js,css,html,svg,png,woff2,mjs}"],
        // The server build never loads the in-page server, the catalogue it seeds or its index of topical sets, so it does not cache them.
        globIgnores: local ? ["pdfjs/**"] : ["**/boot-*.js", "**/catalogue-*.js", "**/topical-*.js"],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        runtimeCaching: [
          {
            // pdf.js fonts and decoders, fetched on first use and then kept for offline use.
            urlPattern: ({ url }) => url.pathname.includes("/pdfjs/"),
            handler: "CacheFirst",
            options: { cacheName: "ial-pdfjs", expiration: { maxEntries: 300 }, cacheableResponse: { statuses: [200] } },
          },
          {
            // Uploaded PDFs are immutable (content-addressed), so cache-first is safe.
            urlPattern: ({ url }) => url.pathname.startsWith("/api/files/"),
            handler: "CacheFirst",
            options: {
              cacheName: "ial-files",
              expiration: { maxEntries: 200 },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],
  server: {
    port: Number(process.env.PORT ?? 3000),
    host: true,
    proxy: {
      "/api": { target: `http://127.0.0.1:${apiPort}`, changeOrigin: false },
    },
  },
  build: {
    outDir: here(local ? "./dist/ipad" : "./dist/client"),
    emptyOutDir: true,
    sourcemap: true,
    chunkSizeWarningLimit: 2500,
  },
});
