// HomeLedger — make.fun entrypoint (Node 22, standard library only).
//
// The site is app/: plain static files a browser opens at app/index.html
// (ES modules + CSS, no build step, no network request). This program
// hands the site in: it copies app/ and screenshots/ from beside this
// file into the output directory and writes dossier.json, the summary
// the judge reads (screenshots, first-load files and bytes, source),
// using the vendored make.fun library.
//
// vendor/makefun-frontend.ts is the kit's copy, unchanged: the scorer
// rebuilds the dossier with its own copy and compares byte for byte.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for
// /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Pre-flight self-check: fail fast with a clear error if the handoff is
// incomplete, instead of letting the scorer refuse it. These mirror the
// scorer's own caps, so a passing run hands in exactly what the scorer
// accepts; the checks change no output bytes when they pass.
import { readdirSync, statSync } from 'node:fs';
if (!existsSync(join(here, 'app', 'index.html'))) {
  throw new Error('HomeLedger self-check failed: app/index.html is missing');
}
const shotFiles = existsSync(join(here, 'screenshots'))
  ? readdirSync(join(here, 'screenshots')).filter((f) => !f.startsWith('.'))
  : [];
if (shotFiles.length < 1 || shotFiles.length > 4) {
  throw new Error(`HomeLedger self-check failed: expected 1-4 screenshots, found ${shotFiles.length}`);
}
for (const f of shotFiles) {
  const size = statSync(join(here, 'screenshots', f)).size;
  if (size > 262144) {
    throw new Error(`HomeLedger self-check failed: screenshot ${f} is ${size} bytes (cap 262144)`);
  }
}

// The scorer's caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse — more than
// 4 screenshots or one over 256 KiB; more than 993 files and directories
// in app/ or 16 MiB of app files (app/ counts beside /output's own
// 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
