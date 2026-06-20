import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// During development the React app runs on :5173 and the API on :3001.
// Proxying /api keeps them same-origin from the browser's point of view,
// so no CORS juggling and the fetch calls can use plain relative paths.
export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173,
        proxy: {
            "/api": "http://localhost:3001",
        },
    },
});
