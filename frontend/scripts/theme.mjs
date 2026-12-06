import { spawnSync } from "node:child_process";
import { existsSync, renameSync, rmSync, statSync } from "node:fs";
import path from "node:path";

const folder = path.join(import.meta.dirname, "../public/themes");
const [source, name] = process.argv.slice(2);

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const ffmpeg = (...args) => {
  const { error, status } = spawnSync(
    "ffmpeg",
    ["-v", "error", "-y", ...args],
    {
      stdio: "inherit",
    },
  );

  if (error) fail("No encontré ffmpeg. Instálalo con: winget install ffmpeg");
  if (status === 0) return;

  rmSync(draft, { force: true });
  fail("ffmpeg no pudo convertir el video");
};

const size = (file) => `${(statSync(file).size / 1e6).toFixed(2)} MB`;

if (!source || !name) fail("Uso: npm run theme <video> <nombre>");
if (!/^[a-z0-9-]+$/.test(name)) {
  fail("El nombre solo lleva minúsculas, números y guiones");
}

const input = path.resolve(process.env.INIT_CWD ?? ".", source);
if (!existsSync(input)) fail(`No existe ${input}`);

const draft = path.join(folder, `${name}.draft.mp4`);
const video = path.join(folder, `${name}.mp4`);
const image = path.join(folder, `${name}.webp`);
const before = size(input);

const filters = "scale='trunc(min(960,iw)/2)*2':-2,fps='min(30,source_fps)'";
const encoder = ["-c:v", "libx264", "-preset", "slow", "-crf", "28"];
const web = ["-pix_fmt", "yuv420p", "-movflags", "+faststart"];

ffmpeg("-i", input, "-an", "-vf", filters, ...encoder, ...web, draft);
ffmpeg("-i", draft, "-frames:v", "1", "-quality", "75", image);
renameSync(draft, video);

console.log(`${name}: ${before} -> ${size(video)}, imagen ${size(image)}`);
console.log("Si es un tema nuevo, agrégalo en src/constants/themes.ts");
