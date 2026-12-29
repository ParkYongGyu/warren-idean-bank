import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 워크스페이스 패키지는 TypeScript 소스를 그대로 내보내므로 Next.js가 변환하게 한다.
  transpilePackages: ["@idea-bank/core"],
};

export default nextConfig;
