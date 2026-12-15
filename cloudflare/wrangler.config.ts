import { defineWranglerConfig } from "wrangler/experimental-config";

export default defineWranglerConfig({
  assetsDirectory: "../public",
  define: {
    BUILD_SHA: JSON.stringify(process.env.HELLO_BUILD_SHA || "development"),
  },
});
