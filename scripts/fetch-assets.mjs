// Downloads the portfolio portrait from the original Lovable deployment into public/images.
// The Lovable export only contains a pointer file for it, not the image itself.
// Usage: npm run fetch-assets   (or pass another base URL as the first argument)
import fs from "node:fs";
import path from "node:path";

const base = process.argv[2] ?? "https://ankush-builds-and-beyond.lovable.app";
const assets = [
  {
    url: "/__l5e/assets-v1/051b5a9b-69da-4e58-81db-6019e1ca469b/ankush-about-portrait.jpeg",
    file: "public/images/ankush-about-portrait.jpeg",
  },
];

for (const { url, file } of assets) {
  let res;
  try {
    res = await fetch(base + url);
  } catch (error) {
    console.error(`Could not reach ${base + url}: ${error.cause?.code ?? error.message}`);
    process.exitCode = 1;
    continue;
  }
  if (!res.ok || !(res.headers.get("content-type") ?? "").startsWith("image/")) {
    console.error(`Failed: ${base + url} -> ${res.status} ${res.headers.get("content-type")}`);
    process.exitCode = 1;
    continue;
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  console.log(`Saved ${file}`);
}
