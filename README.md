# Mes 100 phrases

A phrase-based French trainer: read the English, say it in French out loud, flip to check and hear it.
100 phrases across four categories, built around real spoken forms (`j'ai`, `je peux`, `il y a`)
rather than dictionary infinitives.

Static site — no build step, no framework, no dependencies.

---

## Deploy to GitHub Pages

1. Create a repo (public is simplest; Pages on private repos needs a paid plan).
2. Push these files with `index.html` at the **root**:

```bash
git init
git add .
git commit -m "Mes 100 phrases"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/mes-100-phrases.git
git push -u origin main
```

3. Repo → **Settings → Pages** → Source: *Deploy from a branch* → Branch: `main`, folder `/ (root)` → Save.
4. Wait ~60 seconds. Your URL is `https://YOUR-USERNAME.github.io/mes-100-phrases/`.

On the iPad: open the URL in Safari → Share → **Add to Home Screen**. It opens fullscreen, no browser chrome.

### Two things that will bite you

- **Case sensitivity.** GitHub Pages is case-sensitive; Windows is not. `audio/CL01.mp3` will 404 for
  `audio/cl01.mp3` even though it works locally. Keep filenames lowercase.
- **Test locally over a server, not `file://`.** Run `npx serve` or `python -m http.server 8000`
  in this folder. Opening `index.html` directly works, but audio paths behave differently.

---

## Generate the audio

The app works immediately without this step — it falls back to the browser's built-in French voice.
That fallback is fine on an iPad and poor on Windows. Pre-generated files sound identical everywhere,
play instantly, and work offline.

Requires **Node 18+**. No `npm install`.

### Google Cloud TTS (recommended to start — free and SSML-capable)

Enable the Cloud Text-to-Speech API, create an API key, then:

```bash
export GOOGLE_TTS_KEY=your-key-here      # Windows PowerShell: $env:GOOGLE_TTS_KEY="..."
node scripts/generate-audio.mjs --provider google
```

The slow track uses SSML to stretch the phrase *and* insert a beat between words — much more useful
to a learner than replaying the same clip at reduced speed.

Override the voice with `GOOGLE_VOICE` (default `fr-FR-Wavenet-C`). Wavenet supports SSML;
some newer voice families don't, so keep the slow track on Wavenet if you switch.

### ElevenLabs (best accent quality)

```bash
export ELEVEN_API_KEY=your-key
export ELEVEN_VOICE_ID=voice-id-from-the-voice-library
node scripts/generate-audio.mjs --provider elevenlabs --slow-provider google
```

Find a voice at elevenlabs.io/app/voice-library — filter to French, preview, add it to your voices,
copy its Voice ID. Splitting the slow track to Google gets you ElevenLabs' accent at normal speed
plus real SSML pacing when slowed. If you'd rather stay on one provider, drop `--slow-provider`.

### OpenAI

```bash
export OPENAI_API_KEY=your-key
node scripts/generate-audio.mjs --provider openai
```

### Cost

The whole deck is about **3,100 characters** across both speeds — a one-time cost that fits inside
every provider's free tier. It's a fixed deck, so there's no reason to synthesize at runtime.

### Flags

| Flag | Does |
|---|---|
| `--provider` | `google` (default), `elevenlabs`, `openai` |
| `--slow-provider` | provider for the slow track (defaults to `--provider`) |
| `--slow-rate 0.65` | speaking rate for the slow track |
| `--no-slow` | skip slow files entirely (app slows the normal file instead) |
| `--only cl01,so04` | regenerate specific phrases |
| `--force` | regenerate everything, ignoring the cache |
| `--dry-run` | list what would be written, call no APIs |

Re-running is cheap and safe: `audio/.generated.json` fingerprints each clip's text, so unchanged
phrases are skipped and only edits or additions cost anything. Failures retry on the next run.

---

## Adding phrases

Edit `phrases.js` only — it's the single source of truth for both the app and the generator.

```js
{id:"cl26", fr:"C'est quoi le devoir ?", en:"What's the homework?", cat:"classe"}
```

- `id` — must be unique and **never change after audio exists** (it's the filename).
- `say` — optional, what the voice speaks when it differs from what's shown.
  Used to drop `…`, drop guillemets, and pick the feminine form (`désolée`, `contente`).
- `note` — optional one-line learner tip.
- `cat` — `classe` · `social` · `moi` · `questions`

Then `node scripts/generate-audio.mjs --provider google` (only the new ones generate), commit, push.

---

## Other things it does

- **Print cards** — fold-in-half paper flashcards, French on one side with notebook ruling, English on the other.
- **Export CSV** — Quizlet / Anki–ready.
- **Progress** — saved per-device in `localStorage`. Her iPad's progress is hers; it doesn't sync across devices.
- **Keyboard** — space flips, arrows navigate, `g` marks mastered.

## Audio fallback chain

1. `audio/<id>.mp3` — or `audio/<id>-slow.mp3` for the slow button
2. no slow file → the normal file, played slower with pitch preserved
3. no files at all → the browser's built-in French voice, with a banner explaining why
