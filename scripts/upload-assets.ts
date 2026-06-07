import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || "dzzzrmbia",
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const publicDir = path.join(process.cwd(), "public");

async function uploadFile(filePath: string, folder: string) {
  const full = path.join(publicDir, filePath);
  if (!fs.existsSync(full)) {
    console.log(`Skip missing: ${filePath}`);
    return null;
  }
  const result = await cloudinary.uploader.upload(full, {
    folder: `education-hub-cg/${folder}`,
    public_id: path.basename(filePath, path.extname(filePath)),
    overwrite: true,
    resource_type: "auto",
  });
  console.log(`Uploaded ${filePath} -> ${result.secure_url}`);
  return result.secure_url;
}

async function main() {
  const logoUrl = await uploadFile("logo.svg", "branding");
  const building1 = await uploadFile("building-1.svg", "buildings");
  const building2 = await uploadFile("building-2.svg", "buildings");
  const building3 = await uploadFile("building-3.svg", "buildings");
  const building4 = await uploadFile("building-4.svg", "buildings");

  const urls = {
    logoUrl,
    heroImageUrl: building1,
    buildingImages: [building1, building2, building3, building4].filter(Boolean) as string[],
  };

  const out = path.join(process.cwd(), "src/lib/cloudinary-assets.json");
  fs.writeFileSync(out, JSON.stringify(urls, null, 2));
  console.log("\nSaved URLs to src/lib/cloudinary-assets.json");
  console.log(JSON.stringify(urls, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
