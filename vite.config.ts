import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
export default defineConfig(({ mode }) => ({
  base: "/keytrace-game/",
  ...(mode === "offline"
    ? { plugins: [viteSingleFile()], build: { outDir: "offline" } }
    : {}),
}));
