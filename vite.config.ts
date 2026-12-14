import { defineConfig } from "vite";
export default defineConfig({
  base: "./",
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("cannon-es")) return "physics";
          if (id.includes("three/examples")) return "gltf";
          if (id.includes("three/build/three.core")) return "geometry";
          if (id.includes("three/build")) return "renderer";
        },
      },
    },
  },
});
