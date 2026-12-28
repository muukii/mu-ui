// node web/server.mjs <port>: the page with the parts, and the web version they come from.
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const here = import.meta.dirname;
const parts = join(here, "../../plugins/mu-design-system/skills/mu-design-system/assets/web");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };

createServer((request, response) => {
  const path = normalize(new URL(request.url, "http://localhost").pathname);
  const file = path === "/" ? join(here, "index.html") : path === "/parts.js" ? join(here, "parts.js") : join(parts, path);
  if (!statSync(file, { throwIfNoEntry: false })?.isFile()) return response.writeHead(404).end();
  response.writeHead(200, { "content-type": `${types[extname(file)] ?? "application/octet-stream"}; charset=utf-8` });
  createReadStream(file).pipe(response);
}).listen(Number(process.argv[2]), "127.0.0.1");
