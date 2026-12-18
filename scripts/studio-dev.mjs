import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const labDir = path.join(rootDir, "lab");
const outFile = path.join(labDir, "app.js");
const port = Number(process.env.PORT || 5173);

const clients = new Set();

function broadcastReload() {
  for (const res of clients) {
    try {
      res.write("data: reload\n\n");
    } catch {
      clients.delete(res);
    }
  }
}

const reloadPlugin = {
  name: "nexalph-live-reload",
  setup(build) {
    build.onEnd((result) => {
      if (result.errors.length === 0) {
        console.log(`[Nexalph Lab] Rebuilt bundle (${new Date().toLocaleTimeString()})`);
        broadcastReload();
      } else {
        console.error("[Nexalph Lab] Build error:", result.errors);
      }
    });
  },
};

const ctx = await esbuild.context({
  entryPoints: [path.join(rootDir, "src", "lab", "heroLabApp.ts")],
  bundle: true,
  format: "esm",
  sourcemap: true,
  target: ["es2022"],
  outfile: outFile,
  plugins: [reloadPlugin],
});

await ctx.watch();

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];

  if (urlPath === "/events") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });
    res.write("retry: 1000\n\n");
    clients.add(res);
    req.on("close", () => clients.delete(res));
    return;
  }

  let filePath = path.join(labDir, urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, ""));
  if (!filePath.startsWith(labDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    "Content-Type": mimeTypes[ext] || "application/octet-stream",
    "Cache-Control": "no-store",
  });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(port, "127.0.0.1", () => {
  console.log("");
  console.log("  ╔══════════════════════════════════════════════════════════╗");
  console.log("  ║   NEXALPH STUDIO — LIVE 3D HERO & SET INSPECTOR (LAB)    ║");
  console.log(`  ║   Open in browser: http://localhost:${port}                 ║`);
  console.log("  ║   Drag = Orbit 360° | Scroll = Zoom | Right-Drag = Pan   ║");
  console.log("  ╚══════════════════════════════════════════════════════════╝");
  console.log("");
});
