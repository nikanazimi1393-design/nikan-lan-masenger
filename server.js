const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");
const crypto = require("crypto");

const PORT = Number(process.env.PORT || 3000);
const PUBLIC = path.join(__dirname, "public");
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "messages.json");
fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, "[]");
let messages = [];
try { messages = JSON.parse(fs.readFileSync(DATA_FILE, "utf8")); if (!Array.isArray(messages)) messages = []; } catch { messages = []; }
const devices = new Map();
const TTL = 45000;

function save() {
  const tmp = DATA_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(messages, null, 2), "utf8");
  fs.renameSync(tmp, DATA_FILE);
}
function send(res, status, data) {
  res.writeHead(status, { "Content-Type":"application/json; charset=utf-8", "Cache-Control":"no-store", "X-Content-Type-Options":"nosniff" });
  res.end(JSON.stringify(data));
}
function body(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", chunk => { raw += chunk; if (raw.length > 12000) { reject(new Error("درخواست خیلی بزرگ است.")); req.destroy(); } });
    req.on("end", () => { try { resolve(JSON.parse(raw || "{}")); } catch { reject(new Error("درخواست نامعتبر است.")); } });
    req.on("error", reject);
  });
}
function active() {
  const now = Date.now();
  for (const [id, d] of devices) if (now - d.seen > TTL) devices.delete(id);
  return [...devices.values()].map(({id,name,seen}) => ({id,name,seen}));
}
function ips() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) for (const n of list || [])
    if (n.family === "IPv4" && !n.internal) out.push(n.address);
  return [...new Set(out)];
}
function staticFile(req, res) {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname); } catch { return send(res,400,{error:"آدرس نامعتبر"}); }
  if (pathname === "/") pathname = "/index.html";
  const file = path.resolve(PUBLIC, "." + pathname);
  if (!file.startsWith(PUBLIC + path.sep)) return send(res,403,{error:"دسترسی غیرمجاز"});
  fs.readFile(file, (err, data) => {
    if (err) return send(res,404,{error:"فایل پیدا نشد"});
    const ext = path.extname(file).toLowerCase();
    const types = {".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".json":"application/json; charset=utf-8"};
    res.writeHead(200,{"Content-Type":types[ext] || "application/octet-stream","Cache-Control":"no-cache","X-Content-Type-Options":"nosniff"});
    res.end(data);
  });
}
const server = http.createServer(async (req,res) => {
  const url = new URL(req.url,"http://localhost");
  if (req.method === "GET" && url.pathname === "/api/info") return send(res,200,{name:"Nikan LAN Messenger",port:PORT,ips:ips()});
  if (req.method === "POST" && url.pathname === "/api/register") {
    try {
      const b = await body(req), id = String(b.id || ""), name = String(b.name || "").trim().replace(/[<>]/g,"").slice(0,24);
      if (!/^[a-zA-Z0-9_-]{8,80}$/.test(id) || !name) return send(res,400,{error:"نام یا شناسه دستگاه معتبر نیست."});
      devices.set(id,{id,name,seen:Date.now()});
      return send(res,200,{ok:true});
    } catch(e) { return send(res,400,{error:e.message}); }
  }
  if (req.method === "GET" && url.pathname === "/api/devices") return send(res,200,{devices:active()});
  if (req.method === "GET" && url.pathname === "/api/messages") {
    const id = String(url.searchParams.get("deviceId") || ""), after = Number(url.searchParams.get("after") || 0);
    if (!devices.has(id)) return send(res,401,{error:"ابتدا دستگاه را ثبت کن."});
    return send(res,200,{messages:messages.filter(m => m.id > after && (m.to === id || m.to === "all" || m.from === id))});
  }
  if (req.method === "POST" && url.pathname === "/api/messages") {
    try {
      const b = await body(req), from = String(b.from || ""), to = String(b.to || ""), text = String(b.text || "").trim().slice(0,2000);
      if (!devices.has(from)) return send(res,401,{error:"فرستنده ثبت نشده است."});
      if (!text) return send(res,400,{error:"متن پیام خالی است."});
      if (to !== "all" && !devices.has(to)) return send(res,400,{error:"دستگاه مقصد آنلاین نیست."});
      const m = {id:Date.now()*1000+crypto.randomInt(0,1000),from,fromName:devices.get(from).name,to,text,time:new Date().toISOString()};
      messages.push(m); if (messages.length > 5000) messages = messages.slice(-5000); save();
      return send(res,201,{ok:true,message:m});
    } catch(e) { return send(res,400,{error:e.message}); }
  }
  if (url.pathname.startsWith("/api/")) return send(res,404,{error:"API پیدا نشد."});
  if (req.method !== "GET" && req.method !== "HEAD") return send(res,405,{error:"متد پشتیبانی نمی‌شود."});
  staticFile(req,res);
});
server.listen(PORT,"0.0.0.0",() => {
  console.log("\n=== NIKAN LAN MESSENGER v1.0 ===");
  console.log("روی همین کامپیوتر: http://localhost:" + PORT);
  for (const ip of ips()) console.log("روی دستگاه‌های دیگر: http://" + ip + ":" + PORT);
  console.log("\nبرای توقف سرور Ctrl+C را بزنید. این پنجره باید باز بماند.\n");
});
