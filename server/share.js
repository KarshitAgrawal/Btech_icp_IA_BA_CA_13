import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { publicPage, gate } from "./public.js";
import { route } from "./http.js";
const escape = s => String(s).replace(/[&<>"']/g, c => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
})[c]);
export function shareRoutes(app) {
  app.get("/api/og/:slug", route(async (req, res) => {
    const p = await publicPage(req.params.slug),
      locked = gate(p, req);
    let layers = [];
    if (!locked && p.thumbnailUrl) {
      const u = p.thumbnailUrl;
      let data;
      if (u.startsWith("/samples/")) data = await readFile("public/samples/" + (u.includes("flower") ? "flower.jpg" : "china.jpg"));else if (u.startsWith("/uploads/")) {
        const uploadsRoot = path.resolve("uploads");
        const localPath = path.resolve(uploadsRoot, u.slice("/uploads/".length));
        if (!localPath.startsWith(uploadsRoot + path.sep)) throw Object.assign(new Error("Invalid media path."), {
          status: 400
        });
        data = await readFile(localPath);
      } else data = Buffer.from(await (await fetch(u.replace("/upload/", "/upload/c_fill,w_550,h_630,f_jpg,q_auto/"), {
        signal: AbortSignal.timeout(5000)
      })).arrayBuffer());
      layers.push({
        input: await sharp(data).resize(540, 630).jpeg().toBuffer(),
        left: 660,
        top: 0
      });
    }
    const name = locked ? locked.name : p.recipient.name;
    const title = [...name].slice(0, 36).join("");
    const svg = '<svg width="1200" height="630"><g font-family="sans-serif" fill="#fff5e0"><text x="60" y="100" font-size="28">K E E P S A K E</text><text x="60" y="300" font-size="40">A surprise for</text><text x="60" y="400" font-size="' + Math.min(75, Math.floor(700 / (title.length || 1))) + '">' + escape(title) + '</text></g></svg>';
    layers.push({
      input: Buffer.from(svg),
      left: 0,
      top: 0
    });
    res.set("Cache-Control", "no-store").type("png").send(await sharp({
      create: {
        width: 1200,
        height: 630,
        channels: 3,
        background: "#342c54"
      }
    }).composite(layers).png().toBuffer());
  }));
  app.get("/w/:slug", route(async (req, res) => {
    let name = "A personal surprise",
      status = 200;
    try {
      const p = await publicPage(req.params.slug);
      name = "A keepsake for " + (gate(p, req)?.name || p.recipient.name);
    } catch (e) {
      if (![404, 410].includes(e.status)) throw e;
      status = e.status;
    }
    const url = process.env.APP_URL + "/w/" + encodeURIComponent(req.params.slug);
    const tags = [["og:title", name], ["og:type", "website"], ["og:description", "Open a little world made for you."], ["og:url", url], ...(status === 200 ? [["og:image", process.env.APP_URL + "/api/og/" + encodeURIComponent(req.params.slug)]] : [])];
    let html = await readFile("dist/index.html", "utf8");
    html = html.replace("</head>", tags.map(([k, v]) => '<meta property="' + k + '" content="' + escape(v) + '">').join("") + "</head>");
    res.status(status).set("Cache-Control", "no-store").send(html);
  }));
}
