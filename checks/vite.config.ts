import tailwindcss from "@tailwindcss/vite"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vite"

export default defineConfig({
  root: fileURLToPath(new URL("./fixture", import.meta.url)),
  build: { outDir: fileURLToPath(new URL("../dist-fixture", import.meta.url)), emptyOutDir: true },
  plugins: [tailwindcss()],
  server: { port: 4318, strictPort: true },
})
