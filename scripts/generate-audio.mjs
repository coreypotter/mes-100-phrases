#!/usr/bin/env node
/* ============================================================
   generate-audio.mjs — turn phrases.js into audio/*.mp3

   Run it once. It writes audio/<id>.mp3 (normal) and
   audio/<id>-slow.mp3 (slow), skips anything already generated,
   and only regenerates a file when its text actually changed.

   Usage:
     node scripts/generate-audio.mjs --provider google
     node scripts/generate-audio.mjs --provider elevenlabs --slow-provider google
     node scripts/generate-audio.mjs --provider openai --only cl01,cl02
     node scripts/generate-audio.mjs --provider google --no-slow
     node scripts/generate-audio.mjs --provider google --force
     node scripts/generate-audio.mjs --provider google --dry-run

   Requires Node 18+ (uses built-in fetch). No npm install needed.
   ============================================================ */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const AUDIO_DIR = path.join(ROOT, "audio");
const CACHE_FILE = path.join(AUDIO_DIR, ".generated.json");

const { PHRASES } = require(path.join(ROOT, "phrases.js"));

/* ---------- args ---------- */
const args = process.argv.slice(2);
const flag = (name, fallback = null) => {
  const i = args.indexOf("--" + name);
  return i === -1 ? fallback : (args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : true);
};
const has = name => args.includes("--" + name);

const PROVIDER      = String(flag("provider", "google")).toLowerCase();
const SLOW_PROVIDER = String(flag("slow-provider", PROVIDER)).toLowerCase();
const ONLY          = flag("only") ? String(flag("only")).split(",").map(s => s.trim()) : null;
const MAKE_SLOW     = !has("no-slow");
const FORCE         = has("force");
const DRY           = has("dry-run");
const SLOW_RATE     = Number(flag("slow-rate", 0.65));

/* ---------- providers ---------- */
/* Each returns a Buffer of MP3 bytes. */

async function elevenlabs(text, { slow }) {
  const key = process.env.ELEVEN_API_KEY;
  const voice = process.env.ELEVEN_VOICE_ID;
  if (!key) throw new Error("Set ELEVEN_API_KEY (elevenlabs.io -> profile -> API key)");
  if (!voice) throw new Error(
    "Set ELEVEN_VOICE_ID. Find one at elevenlabs.io/app/voice-library — filter by French,\n" +
    "  preview a few, add one to your voices, then copy its Voice ID."
  );
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: { "xi-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        model_id: process.env.ELEVEN_MODEL || "eleven_multilingual_v2",
        // slower, steadier delivery for the slow track
        voice_settings: { stability: slow ? 0.75 : 0.5, similarity_boost: 0.75, speed: slow ? 0.75 : 1.0 }
      })
    }
  );
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return Buffer.from(await res.arrayBuffer());
}

async function google(text, { slow }) {
  const key = process.env.GOOGLE_TTS_KEY;
  if (!key) throw new Error("Set GOOGLE_TTS_KEY (Cloud console -> APIs & Services -> Credentials -> API key,\n  with the Cloud Text-to-Speech API enabled)");
  const voiceName = process.env.GOOGLE_VOICE || "fr-FR-Wavenet-C";
  // For the slow track, SSML stretches the phrase AND adds a beat between words,
  // which is far more useful to a learner than just playing the same audio slower.
  const input = slow
    ? { ssml: `<speak><prosody rate="${SLOW_RATE}">${text.split(/\s+/).map(esc).join(' <break time="90ms"/> ')}</prosody></speak>` }
    : { text };
  const res = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${key}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      input,
      voice: { languageCode: "fr-FR", name: voiceName },
      audioConfig: { audioEncoding: "MP3", speakingRate: 1.0, pitch: 0 }
    })
  });
  if (!res.ok) throw new Error(`Google ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  if (!data.audioContent) throw new Error("Google returned no audioContent");
  return Buffer.from(data.audioContent, "base64");
}

async function openai(text, { slow }) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("Set OPENAI_API_KEY");
  const res = await fetch("https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.OPENAI_TTS_MODEL || "gpt-4o-mini-tts",
      voice: process.env.OPENAI_VOICE || "shimmer",
      input: text,
      speed: slow ? SLOW_RATE : 1.0,
      instructions: "Speak in clear, natural Parisian French, as a friendly teacher addressing a beginner student."
    })
  });
  if (!res.ok) throw new Error(`OpenAI ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return Buffer.from(await res.arrayBuffer());
}

const PROVIDERS = { elevenlabs, google, openai };

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

/* What the voice actually says: prefer `say`, strip ellipses and guillemets. */
function spoken(p) {
  return (p.say || p.fr).replace(/…/g, "").replace(/[«»]/g, "").replace(/\s+/g, " ").trim();
}

/* ---------- cache ---------- */
fs.mkdirSync(AUDIO_DIR, { recursive: true });
let cache = {};
if (fs.existsSync(CACHE_FILE)) {
  try { cache = JSON.parse(fs.readFileSync(CACHE_FILE, "utf8")); } catch { cache = {}; }
}
const stamp = (text, provider, slow) =>
  crypto.createHash("sha1")
    .update([text, provider, slow ? "slow" + SLOW_RATE : "normal",
             process.env.ELEVEN_VOICE_ID || process.env.GOOGLE_VOICE || process.env.OPENAI_VOICE || ""].join("|"))
    .digest("hex").slice(0, 12);

const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- run ---------- */
const jobs = [];
for (const p of PHRASES) {
  if (ONLY && !ONLY.includes(p.id)) continue;
  jobs.push({ p, slow: false, provider: PROVIDER, file: `${p.id}.mp3` });
  if (MAKE_SLOW) jobs.push({ p, slow: true, provider: SLOW_PROVIDER, file: `${p.id}-slow.mp3` });
}

console.log(`\nMes 100 phrases — audio generator`);
console.log(`  normal: ${PROVIDER}${MAKE_SLOW ? `   slow: ${SLOW_PROVIDER} (rate ${SLOW_RATE})` : "   slow: skipped"}`);
console.log(`  ${jobs.length} clips queued\n`);

let made = 0, skipped = 0, failed = 0, chars = 0;

for (const job of jobs) {
  const text = spoken(job.p);
  const out = path.join(AUDIO_DIR, job.file);
  const want = stamp(text, job.provider, job.slow);

  if (!FORCE && fs.existsSync(out) && cache[job.file] === want) { skipped++; continue; }

  if (DRY) { console.log(`  would write ${job.file}  "${text}"`); made++; chars += text.length; continue; }

  const fn = PROVIDERS[job.provider];
  if (!fn) { console.error(`  ! unknown provider "${job.provider}" — use elevenlabs, google, or openai`); process.exit(1); }

  let ok = false;
  for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
    try {
      const buf = await fn(text, { slow: job.slow });
      if (!buf || buf.length < 512) throw new Error("suspiciously small audio response");
      fs.writeFileSync(out, buf);
      cache[job.file] = want;
      made++; chars += text.length; ok = true;
      process.stdout.write(`  ✓ ${job.file.padEnd(16)} ${text}\n`);
    } catch (err) {
      if (attempt === 3) { failed++; console.error(`  ✗ ${job.file}: ${err.message}`); }
      else await sleep(1200 * attempt); // back off on rate limits / blips
    }
  }
  fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2));
  await sleep(120); // be polite to the API
}

console.log(`\n  written ${made} · unchanged ${skipped} · failed ${failed} · ~${chars} characters billed`);
if (failed) console.log(`  Re-run the same command — finished files are skipped, only failures retry.`);
console.log(`  Next: git add audio && git commit -m "audio" && git push\n`);
