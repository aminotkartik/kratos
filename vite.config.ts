import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Dev/preview middleware for the share-image endpoint.
 *
 * The handler is loaded through Vite's own SSR module graph (`ssrLoadModule`)
 * rather than imported statically: the card data imports the app's image
 * assets, which the config bundle cannot resolve. Pulling it in lazily means
 * Vite transforms the TypeScript and rewrites the asset imports for us.
 */
/**
 * Dev/preview middleware for the video export endpoints.
 *
 * Same lazy-loading trick as the card API: the handler imports nothing that the
 * config bundle cannot resolve, and rendering (which spawns Chromium) only ever
 * happens inside the running server.
 */
function videoApi(): Plugin {
  const mount = (server: { middlewares: { use: (fn: (req: never, res: never, next: () => void) => void) => void }; ssrLoadModule?: (url: string) => Promise<unknown> }) => {
    server.middlewares.use(async (req, res, next) => {
      const r = req as unknown as { url?: string };
      const s = res as unknown as { statusCode: number; setHeader: (k: string, v: string) => void; end: (b?: unknown) => void };
      if (!r.url?.startsWith("/api/video")) return next();
      if (!server.ssrLoadModule) {
        s.statusCode = 503;
        s.end(JSON.stringify({ state: "unavailable" }));
        return;
      }
      try {
        const mod = (await server.ssrLoadModule("/server/video-api.ts")) as {
          handleVideoRequest: (url: string, res: typeof s, origin: string) => Promise<void>;
        };
        const origin = `http://127.0.0.1:${(server as unknown as { config: { server: { port: number } } }).config.server.port}`;
        await mod.handleVideoRequest(r.url, s, origin);
      } catch (err) {
        console.error("[video-api]", err);
        s.statusCode = 500;
        s.end(JSON.stringify({ state: "error", error: "Render failed" }));
      }
    });
  };
  return {
    name: "wrapped-video-api",
    configureServer(server) {
      mount(server as never);
    },
    configurePreviewServer(server) {
      mount(server as never);
    },
  };
}

function cardApi(): Plugin {
  const mount = (server: {
    middlewares: { use: (fn: (req: never, res: never, next: () => void) => void) => void };
    ssrLoadModule?: (url: string) => Promise<unknown>;
  }) => {
    server.middlewares.use(async (req, res, next) => {
      const r = req as unknown as { url?: string };
      const s = res as unknown as { statusCode: number; setHeader: (k: string, v: string) => void; end: (b?: unknown) => void };
      if (!r.url?.startsWith("/api/card")) return next();
      if (!server.ssrLoadModule) {
        s.statusCode = 501;
        s.end("Card rendering needs the dev server");
        return;
      }
      try {
        const mod = (await server.ssrLoadModule("/server/card-api.ts")) as {
          handleCardRequest: (url: string, res: typeof s, origin: string) => Promise<void>;
        };
        const origin = `http://127.0.0.1:${(server as unknown as { config: { server: { port: number } } }).config.server.port}`;
        await mod.handleCardRequest(r.url, s, origin);
      } catch (err) {
        console.error("[card-api]", err);
        s.statusCode = 500;
        s.end("Render failed");
      }
    });
  };

  return {
    name: "wrapped-card-api",
    configureServer(server) {
      mount(server as never);
    },
    configurePreviewServer(server) {
      mount(server as never);
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // the recap is a single self-contained HTML file so it can be shipped anywhere
    viteSingleFile({ removeViteModuleLoader: true }),
    cardApi(),
    videoApi(),
  ],
  server: {
    host: "0.0.0.0",
    // served behind the Arena preview proxy, whose host is generated per sandbox
    allowedHosts: true,
    hmr: { clientPort: 443, protocol: "wss" },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
