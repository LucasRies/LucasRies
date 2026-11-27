#!/usr/bin/env node
// Guarantees an icon on every badge in the profile README.
// Short Shields badges keep using Simple Icons slugs. Brands that Simple Icons
// no longer ships are rendered as local SVG badges built from Devicon icons,
// avoiding very long data-URI URLs that GitHub's image proxy fails to render.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const README = join(ROOT, 'README.md');
const BADGE_DIR = join(ROOT, 'assets', 'badges');

const SIMPLE = [
  [/logo=claude(?=[&?)])/g, 'logo=claudecode'],
  [/logo=codex(?=[&?)])/g, 'logo=openaigym'],
  [/logo=chatgpt(?=[&?)])/g, 'logo=openaigym'],
  [/logo=openai(?=[&?)])/g, 'logo=openaigym'],
  [/logo=gemini(?=[&?)])/g, 'logo=googlegemini'],
  [/logo=terminal(?=[&?)])/g, 'logo=gnometerminal'],
  [/logo=githubcli(?=[&?)])/g, 'logo=github'],
  [/logo=node\.js(?=[&?)])/g, 'logo=nodedotjs'],
  [/logo=pest(?=[&?)])/g, 'logo=php'],
  [/logo=tailwind-css(?=[&?)])/g, 'logo=tailwindcss'],
];

const ICONS = [
  { label: 'Java', file: 'java', color: '007396', devicon: 'java/java-original.svg' },
  { label: 'AWS', file: 'aws', color: '232F3E', devicon: 'amazonwebservices/amazonwebservices-original.svg' },
  { label: 'Oracle', file: 'oracle', color: 'F80000', devicon: 'oracle/oracle-original.svg' },
  { label: 'PowerShell', file: 'powershell', color: '5391FE', devicon: 'powershell/powershell-original.svg' },
  { label: 'Playwright', file: 'playwright', color: '45BA4B', devicon: 'playwright/playwright-original.svg' },
  { label: 'LinkedIn', file: 'linkedin', color: '0077B5', devicon: 'linkedin/linkedin-original.svg' },
];

function esc(text) {
  return String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function svgBadge(label, color, svg) {
  const b64 = Buffer.from(svg, 'utf8').toString('base64');
  const width = Math.ceil(32 + label.length * 7.6 + 12);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="28" viewBox="0 0 ${width} 28" role="img" aria-label="${esc(label)}">
  <rect width="${width}" height="28" rx="3" fill="#${color}"/>
  <image x="9" y="6" width="16" height="16" href="data:image/svg+xml;base64,${b64}"/>
  <text x="32" y="19" fill="#ffffff" font-family="Verdana,DejaVu Sans,sans-serif" font-size="11" font-weight="bold">${esc(label)}</text>
</svg>
`;
}

async function main() {
  mkdirSync(BADGE_DIR, { recursive: true });
  let md = readFileSync(README, 'utf8');
  for (const [from, to] of SIMPLE) md = md.replace(from, to);

  for (const { label, file, color, devicon } of ICONS) {
    const res = await fetch(`https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${devicon}`);
    if (!res.ok) throw new Error(`Devicon ${devicon}: HTTP ${res.status}`);
    const svg = svgBadge(label, color, await res.text());
    writeFileSync(join(BADGE_DIR, `${file}.svg`), svg, 'utf8');
    md = md.replace(new RegExp(`!\\[${label}\\]\\([^)]*\\)`, 'g'), `![${label}](assets/badges/${file}.svg)`);
  }

  writeFileSync(README, md, 'utf8');
  console.log(`updated ${README} and ${BADGE_DIR}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
