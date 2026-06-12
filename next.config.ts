import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export", // 静的HTMLとして出力（outフォルダが生成されるようになります）
  trailingSlash: true, // 他社サーバーでURLのルーティングエラーを防ぐための安全策
  images: {
    unoptimized: true, // 静的出力ではNext.js標準の画像最適化サーバーが使えないため必須
  },
  // サブディレクトリにアップする場合
  // basePath: "/expo2026",
};

export default nextConfig;
