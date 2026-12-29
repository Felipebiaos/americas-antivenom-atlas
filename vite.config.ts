import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// base relativo: funciona em https://<user>.github.io/<repo>/ sem configuração extra.
export default defineConfig({ base: "./", plugins: [react(), tailwindcss()] });
