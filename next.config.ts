import type { NextConfig } from "next";

const config: NextConfig = {
  // This folder is the whole project. Without this, Next looks for a lockfile further up and warns.
  turbopack: { root: __dirname },
};

export default config;
