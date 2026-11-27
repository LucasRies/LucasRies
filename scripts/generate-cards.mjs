#!/usr/bin/env node
// Gera cards SVG dos projetos privados para o README do perfil.
// Em Actions: usa GH_TOKEN (PAT fine-grained). Localmente: usa `gh api` (CLI autenticada).
// Sem nenhum dos dois: usa os dados estáticos abaixo, para o workflow nunca quebrar.

import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = join(ROOT, 'assets');

const PROJECTS = [
  {
    repo: 'LucasRies/kontabil',
    name: 'Kontabil',
    file: 'kontabil.svg',
    label: 'GESTÃO CONTÁBIL',
    stack: ['Laravel 13', 'Inertia 3', 'React 19', 'Pest', 'Playwright'],
    fallback:
      'Plataforma de gestão para escritórios contábeis e condominiais: clientes, documentos, obrigações, faturamento e relatórios.',
    link: 'https://github.com/LucasRies/showcase-kontabil',
  },
  {
    repo: 'LucasRies/ink-sara-deyse',
    name: 'Ink Sara Deyse',
    file: 'ink-sara-deyse.svg',
    label: 'ESTÚDIO DE TATUAGEM',
    stack: ['React 19', 'TypeScript', 'Firebase', 'PWA', 'Tailwind 4'],
    fallback:
      'Gestão completa de estúdio de tatuagem: agenda, clientes, estoque, receitas e fluxo financeiro em um PWA.',
    link: 'https://github.com/LucasRies/showcase-ink-sara-deyse',
  },
];

function esc(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function wrap(text, max = 60) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    if ((line + ' ' + word).trim().length > max && line) {
      lines.push(line.trim());
      line = word;
    } else {
      line = `${line} ${word}`.trim();
    }
  }
  if (line) lines.push(line.trim());
  return lines.slice(0, 3);
}

function fetchRepo(repo) {
  const token = process.env.GH_TOKEN;
  if (token) {
    return fetch(`https://api.github.com/repos/${repo}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'lucasries-profile-cards',
      },
    }).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    });
  }
  try {
    const out = execFileSync('gh', ['api', `/repos/${repo}`], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return Promise.resolve(JSON.parse(out));
  } catch (error) {
    console.warn(`[aviso] sem acesso a ${repo} (${error.message}). Usando dados estáticos.`);
    return Promise.resolve(null);
  }
}

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}

function chip(text, x, index) {
  const width = Math.max(56, text.length * 6.6 + 16);
  return `<g transform="translate(${x},0)">
    <rect width="${width}" height="24" rx="12" fill="#1f2430" stroke="#394154"/>
    <text x="${width / 2}" y="16" fill="#c9d4e8" font-size="11" font-family="Segoe UI, Arial, sans-serif" text-anchor="middle">${esc(text)}</text>
  </g>`;
}

function card(project, data) {
  const description = data?.description || project.fallback;
  const lines = wrap(description, 62);
  const descriptionSvg = lines
    .map(
      (line, i) =>
        `<text x="26" y="${86 + i * 18}" fill="#9fadc4" font-size="12.5" font-family="Segoe UI, Arial, sans-serif">${esc(line)}</text>`,
    )
    .join('\n');

  let x = 26;
  const chips = project.stack
    .map((item) => {
      const width = Math.max(56, item.length * 6.6 + 16);
      const result = chip(item, x, 0);
      x += width + 8;
      return result;
    })
    .join('\n');

  const meta = [
    data?.language ? esc(data.language) : 'Privado',
    `atualizado ${formatDate(data?.pushed_at)}`,
    data?.size ? `${data.size} KB` : 'código privado',
  ].join('  ·  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="470" height="186" viewBox="0 0 470 186" role="img" aria-label="${esc(project.name)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#111827"/>
      <stop offset="100%" stop-color="#1b1426"/>
    </linearGradient>
  </defs>
  <rect x="1" y="1" width="468" height="184" rx="14" fill="url(#bg)" stroke="#394154"/>
  <rect x="26" y="22" width="72" height="20" rx="10" fill="#6d28d9" fill-opacity="0.22" stroke="#a78bfa"/>
  <text x="62" y="36" fill="#c4b5fd" font-size="10" font-family="Segoe UI, Arial, sans-serif" text-anchor="middle" letter-spacing="1">PRIVADO</text>
  <text x="110" y="37" fill="#f8fafc" font-size="19" font-weight="600" font-family="Segoe UI, Arial, sans-serif">${esc(project.name)}</text>
  ${descriptionSvg}
  <g transform="translate(0,150)">${chips}</g>
  <text x="26" y="176" fill="#718096" font-size="10.5" font-family="Segoe UI, Arial, sans-serif">${esc(meta)}</text>
  <text x="444" y="176" fill="#a78bfa" font-size="10.5" font-family="Segoe UI, Arial, sans-serif" text-anchor="end">case study →</text>
</svg>
`;
}

async function main() {
  mkdirSync(ASSETS, { recursive: true });
  for (const project of PROJECTS) {
    let data = null;
    try {
      data = await fetchRepo(project.repo);
    } catch (error) {
      console.warn(`[aviso] falha ao ler ${project.repo}: ${error.message}. Usando dados estáticos.`);
    }
    const svg = card(project, data);
    writeFileSync(join(ASSETS, project.file), svg, 'utf8');
    console.log(`ok  assets/${project.file}  (${data ? 'API' : 'fallback'})`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
