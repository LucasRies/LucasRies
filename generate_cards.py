#!/usr/bin/env python3
"""Generate elegant SVG cards for the 'Featured projects' section of the GitHub profile README.
Usage: python3 generate_cards.py  (writes the SVGs into ./assets/)
To add a project, append a new dictionary to PROJECTS."""

import os
from xml.sax.saxutils import escape

W, H, PAD = 440, 244, 24

PROJECTS = [
    {
        "file": "kontabil-card-v2.svg", "name": "Kontabil", "letter": "K",
        "tagline": "Accounting & condominium SaaS",
        "desc": ["Management platform for accounting and",
                 "condominium firms: clients, documents,",
                 "deadlines, billing and reports."],
        "stack": ["Laravel 13", "Inertia 3", "React 19", "Pest", "Playwright"],
        "updated": "Updated Nov 2026",
        "c1": "#9DB8D2", "c2": "#C3B1D6", "cta": "#A9C2DA",
    },
    {
        "file": "ink-card-v2.svg", "name": "Ink Sara Deyse", "letter": "I",
        "tagline": "Tattoo studio management PWA",
        "desc": ["Tattoo studio management: appointments,",
                 "clients, stock, recipes and cash flow in a",
                 "progressive web app."],
        "stack": ["React 19", "TypeScript", "Firebase", "PWA", "Tailwind 4"],
        "updated": "Updated Sep 2026",
        "c1": "#C9A8C2", "c2": "#D9B8A8", "cta": "#D3B6C9",
    },
]

FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"


def chips(stack, y):
    out, x = [], PAD
    for t in stack:
        w = round(len(t) * 6.3 + 22)
        out.append(
            f'<rect x="{x}" y="{y}" width="{w}" height="26" rx="13" fill="#ffffff" fill-opacity="0.04" stroke="#ffffff" stroke-opacity="0.09"/>'
            f'<text x="{x + w/2}" y="{y + 17}" text-anchor="middle" font-size="11.5" font-weight="500" fill="#C2CCD8">{escape(t)}</text>')
        x += w + 7
    return "\n".join(out)


def card(p):
    c1, c2, cta = p["c1"], p["c2"], p["cta"]
    desc = "\n".join(
        f'<text x="{PAD}" y="{104 + i*19}" font-size="13" fill="#ADB8C6">{escape(l)}</text>'
        for i, l in enumerate(p["desc"]))
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="{FONT}" role="img" aria-label="{escape(p['name'])} case study card">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#12161E"/><stop offset="1" stop-color="#171B25"/></linearGradient>
    <linearGradient id="ac" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>
    <clipPath id="clip"><rect width="{W}" height="{H}" rx="16"/></clipPath>
  </defs>
  <g clip-path="url(#clip)">
    <rect width="{W}" height="{H}" fill="url(#bg)"/>
    <rect width="{W}" height="3" fill="url(#ac)"/>
  </g>
  <rect x="0.5" y="0.5" width="{W-1}" height="{H-1}" rx="16" fill="none" stroke="#2B3340"/>

  <rect x="{PAD}" y="30" width="40" height="40" rx="11" fill="url(#ac)"/>
  <text x="{PAD+20}" y="57" text-anchor="middle" font-size="20" font-weight="700" fill="#12161E">{p['letter']}</text>
  <text x="{PAD+54}" y="48" font-size="19" font-weight="600" fill="#E6ECF4">{escape(p['name'])}</text>
  <text x="{PAD+54}" y="66" font-size="12" fill="#909CAB">{escape(p['tagline'])}</text>

  <g transform="translate({W-PAD-114},32)">
    <rect width="114" height="22" rx="11" fill="#ffffff" fill-opacity="0.04" stroke="#ffffff" stroke-opacity="0.10"/>
    <rect x="11" y="10.5" width="7" height="6" rx="1.2" fill="#9AA6B6"/>
    <path d="M12.5 10.5v-1.8a2 2 0 0 1 4 0v1.8" fill="none" stroke="#9AA6B6" stroke-width="1.2"/>
    <text x="24" y="15" font-size="10" font-weight="600" letter-spacing="0.8" fill="#9AA6B6">PRIVATE REPO</text>
  </g>

{desc}

{chips(p['stack'], 160)}

  <line x1="{PAD}" y1="204" x2="{W-PAD}" y2="204" stroke="#ffffff" stroke-opacity="0.07"/>
  <text x="{PAD}" y="227" font-size="11" fill="#7D8998">{escape(p['updated'])}</text>
  <text x="{W-PAD}" y="227" text-anchor="end" font-size="12.5" font-weight="600" fill="{cta}">Read the case study  →</text>
</svg>'''


if __name__ == "__main__":
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets")
    os.makedirs(out, exist_ok=True)
    for p in PROJECTS:
        with open(os.path.join(out, p["file"]), "w", encoding="utf-8") as f:
            f.write(card(p))
        print("ok", p["file"])
