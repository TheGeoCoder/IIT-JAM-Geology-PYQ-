import type { NextConfig } from "next";
// Also list exact files because Windows route tracing can miss directory globs.
const localOnly = ["./.strata/**/*", "./.env.local",
  ...["", "-journal", "-wal", "-shm"].map(suffix=>"./.strata/insights.sqlite"+suffix)];
const config: NextConfig = {
  devIndicators: false,
  outputFileTracingExcludes: { "/*": localOnly, "next-server": localOnly },
};
export default config;
