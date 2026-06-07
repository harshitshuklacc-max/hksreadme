import { createHash } from "crypto";
import fs from "fs";
import path from "path";

const CLOUD = "dzzzrmbia";
const API_KEY = "342932284558972";
const API_SECRET = "mJmK3bIcxc_g0XCJI4kLNuuYLIQ";
const publicDir = path.join(process.cwd(), "public");

function findFile(candidates) {
  for (const f of candidates) {
    const p = path.join(publicDir, f);
    if (fs.existsSync(p)) return { file: f, path: p };
  }
  return null;
}

function mimeFor(file) {
  const ext = path.extname(file).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".webp") return "image/webp";
  return "image/svg+xml";
}

async function upload(filePath, fileName, folder) {
  const timestamp = Math.floor(Date.now() / 1000);
  const publicId = path.basename(fileName, path.extname(fileName));
  const params = `folder=education-hub-cg/${folder}&public_id=${publicId}&timestamp=${timestamp}`;
  const signature = createHash("sha1").update(params + API_SECRET).digest("hex");

  const form = new FormData();
  form.append("file", new Blob([fs.readFileSync(filePath)], { type: mimeFor(fileName) }), fileName);
  form.append("api_key", API_KEY);
  form.append("timestamp", String(timestamp));
  form.append("signature", signature);
  form.append("folder", `education-hub-cg/${folder}`);
  form.append("public_id", publicId);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, { method: "POST", body: form });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || JSON.stringify(data));
  console.log(`OK ${fileName} -> ${data.secure_url}`);
  return data.secure_url;
}

const logo = findFile(["logo.png", "logo.jpg", "logo.jpeg", "logo.webp", "logo.svg"]);
const building = findFile(["building-1.jpg", "building-1.png", "building-1.jpeg", "building.jpg", "building.png", "building-1.svg"]);

if (!logo) { console.error("ERROR: Save your logo as public/logo.png"); process.exit(1); }
if (!building) { console.error("ERROR: Save building photo as public/building-1.jpg"); process.exit(1); }

const urls = { logoUrl: null, heroImageUrl: null, buildingImages: [] };
urls.logoUrl = await upload(logo.path, logo.file, "branding");
urls.heroImageUrl = await upload(building.path, building.file, "buildings");
urls.buildingImages.push(urls.heroImageUrl);

fs.writeFileSync(path.join(process.cwd(), "src/lib/cloudinary-assets.json"), JSON.stringify(urls, null, 2));
console.log("\nDone!", urls);
