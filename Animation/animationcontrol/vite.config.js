// vite.config.js - 最简局域网访问配置
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: '0.0.0.0', // 核心：允许局域网访问
    port: 5173, // 端口可自定义（比如8080），冲突会自动换
    open: true // 启动时自动打开浏览器（可选）
  }
});