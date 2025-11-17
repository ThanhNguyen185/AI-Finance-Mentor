import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    // chỉ dùng componentTagger khi development
    ...(mode === "development" ? [componentTagger()] : []),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    // Tăng giới hạn size để không bị cảnh báo chunk quá lớn
    chunkSizeWarningLimit: 1000, // 1000kb = 1MB, bạn có thể chỉnh số khác nếu muốn
    outDir: "dist", // thư mục output, Vite mặc định cũng là "dist"
  },
}));
