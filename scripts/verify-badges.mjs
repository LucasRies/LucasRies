#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const md = readFileSync(join(ROOT, 'README.md'), 'utf8');
const refs = [...new Set((md.match(/!\[[^\]]+\]\([^)]+\)/g) || []).map((m) => m.slice(m.indexOf('(') + 1, m.lastIndexOf(')'))))];

const results = await Promise.all(
  refs.map(async (ref) => {
    try {
      const body = ref.startsWith('assets/')
        ? existsSync(join(ROOT, ref))
          ? readFileSync(join(ROOT, ref), 'utf8')
          : ''
        : await (await fetch(ref)).text();
      return { ref, icon: body.includes('<image') };
    } catch {
      return { ref, icon: false };
    }
  }),
);

const bad = results.filter((r) => !r.icon);
console.log(`badges=${results.length} without_icon=${bad.length}`);
for (const r of bad) console.log(r.ref.slice(0, 160));
process.exitCode = bad.length ? 1 : 0;
