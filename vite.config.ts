import { sentryVitePlugin } from "@sentry/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { defineConfig, normalizePath, type Plugin } from "vite";
import { Mode, plugin as mdPlugin } from "vite-plugin-markdown";
import Sitemap from "vite-plugin-sitemap";
import { md } from "./src/lib/utils.ts";

const srcDir = path.resolve(import.meta.dirname, "src");

// GitHub Pages needs a real directory index for each direct BrowserRouter URL.
const githubPagesRoutes: Plugin = {
  name: "github-pages-routes",
  apply: "build",
  enforce: "post",
  generateBundle(_, bundle) {
    const index = bundle["index.html"];
    if (index?.type !== "asset") {
      this.error("Missing built index.html for GitHub Pages routes");
    }

    const routes = ["projects", "blog"];
    // Follow the Markdown modules included by the blog's import.meta.glob.
    const blogDir = normalizePath(path.join(srcDir, "content/blog"));
    for (const id of this.getModuleIds()) {
      if (id.endsWith(".md") && normalizePath(path.dirname(id)) === blogDir) {
        routes.push(`blog/${path.basename(id, ".md")}`);
      }
    }

    for (const route of routes) {
      this.emitFile({
        type: "asset",
        fileName: `${route}/index.html`,
        source: index.source,
      });
    }
  },
};

// https://vitejs.dev/config/
export default defineConfig(() => ({
  server: {
    host: "::",
    allowedHosts: [".lan"],
  },
  build: {
    sourcemap: true,
  },
  plugins: [
    react(),
    tailwindcss(),
    mdPlugin({
      mode: [Mode.MARKDOWN, Mode.HTML],
      markdown: (body) => md.render(body),
    }),
    githubPagesRoutes,
    sentryVitePlugin({
      org: process.env.SENTRY_ORG,
      project: process.env.SENTRY_PROJECT,

      // Auth tokens can be obtained from https://sentry.io/orgredirect/organizations/:orgslug/settings/auth-tokens/
      authToken: process.env.SENTRY_AUTH_TOKEN,
    }),
    Sitemap({ hostname: "https://baoge.dev" }),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": srcDir,
    },
  },
}));
