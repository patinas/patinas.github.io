#!/usr/bin/env node
// Design floor check for every page: language pairs, contrast computed from the theme
// tokens, minimum text size, no capitals labels or middle-dot meta strings, focus ring,
// no sideways scroll, 44px nav buttons, motion only when the visitor has not asked for less.
// Usage: node tools/design-check.mjs   (run from repo root; exit 1 on any failure)
import { readFileSync, readdirSync } from 'node:fs';

const failures = [];
const fail = (file, msg) => failures.push(`FAIL ${file} ${msg}`);
const unescape = (s) => s.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const hex = (h) => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map((c) => c + c).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const lum = (rgb) => rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const blend = (fg, alpha, bg) => fg.map((v, i) => Math.round(v * alpha + bg[i] * (1 - alpha)));
const tokens = (block) => Object.fromEntries([...(block || '').matchAll(/--([a-z-]+):\s*(#[0-9a-f]{3,6})\b/gi)].map((m) => [m[1], m[2]]));

for (const file of readdirSync('.').filter((f) => f.endsWith('.html')).sort()) {
  const html = readFileSync(file, 'utf8');
  const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');

  // Language pairs: every data-en has a data-da, the shown text is the English one, and a
  // paired node holds text only (the switcher replaces textContent, so a link inside is lost).
  const en = (html.match(/\sdata-en="/g) || []).length, da = (html.match(/\sdata-da="/g) || []).length;
  if (en !== da) fail(file, `[pairing] ${en} data-en but ${da} data-da`);
  for (const m of html.matchAll(/<([a-z0-9]+)\b[^>]*\sdata-en="([^"]*)"[^>]*>([\s\S]*?)<\/\1>/g)) {
    const [, , enText, inner] = m;
    if (!/\sdata-da="/.test(m[0].slice(0, m[0].indexOf('>')))) fail(file, `[pairing] data-en without data-da: "${enText.slice(0, 40)}"`);
    if (/<[a-z]/i.test(inner)) fail(file, `[pairing] markup inside a paired text node: "${enText.slice(0, 40)}"`);
    else if (unescape(inner) !== unescape(enText)) fail(file, `[pairing] text differs from data-en: "${enText.slice(0, 40)}"`);
  }

  // Contrast from the tokens, dark (:root) and light theme.
  const themes = { dark: tokens(css.match(/:root\{([^}]*)\}/)?.[1]) };
  themes.light = { ...themes.dark, ...tokens(css.match(/html\[data-theme="light"\]\{([^}]*)\}/)?.[1]) };
  for (const [name, t] of Object.entries(themes)) {
    for (const fg of ['ink', 'muted', 'comment', 'accent']) for (const bg of ['bg', 'panel', 'btnface']) {
      if (!t[fg] || !t[bg]) continue;
      const r = ratio(hex(t[fg]), hex(t[bg]));
      if (r < 4.5) fail(file, `[contrast] ${name} theme: --${fg} ${t[fg]} on --${bg} ${t[bg]} is ${r.toFixed(2)}:1, needs 4.5:1`);
    }
    if (t['accent-ink'] && t.accent) { const r = ratio(hex(t['accent-ink']), hex(t.accent)); if (r < 4.5) fail(file, `[contrast] ${name} theme: --accent-ink on --accent is ${r.toFixed(2)}:1, needs 4.5:1`); }
  }
  if (/class="badge/.test(html)) {
    const tint = hex('#e0b93f'), lightBadge = css.match(/html\[data-theme="light"\] \.badge\{color:(#[0-9a-f]{3,6})/i)?.[1];
    if (!lightBadge) fail(file, '[contrast] light theme: badges keep the dark-theme yellow #e0b93f');
    else for (const bg of [themes.light.bg, themes.light.panel]) { const r = ratio(hex(lightBadge), blend(tint, 0.12, hex(bg))); if (r < 4.5) fail(file, `[contrast] light theme: badge ${lightBadge} on its tint over ${bg} is ${r.toFixed(2)}:1`); }
  }

  // Text size, capitals and letter-spacing.
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const [, sel, body] = m;
    for (const d of body.matchAll(/(?:^|;)\s*font(?:-size)?\s*:([^;]*)/g)) {
      for (const size of d[1].matchAll(/(?:^|[\s(,])([\d.]+)(rem|px)\b/g)) {
        const px = parseFloat(size[1]) * (size[2] === 'rem' ? 16 : 1);
        if (px < 12) fail(file, `[size] ${sel.trim()} sets ${size[1]}${size[2]} (${px}px), under 12px`);
      }
    }
    if (/text-transform\s*:\s*uppercase/.test(body)) fail(file, `[caps] ${sel.trim()} is set in capitals`);
    const ls = body.match(/letter-spacing\s*:\s*([\d.]+)em/); if (ls && parseFloat(ls[1]) > 0.03) fail(file, `[caps] ${sel.trim()} is letter-spaced ${ls[1]}em`);
  }
  for (const m of html.matchAll(/<span class="(tag|badge)[^"]*"[^>]*>([^<]*)</g)) if (/[A-Z]{2}/.test(m[2]) && !/[a-z]/.test(m[2]) && m[2].length > 4) fail(file, `[caps] ${m[1]} label typed in capitals: "${m[2]}"`);

  // Template punctuation: meta strings joined by two or more middle dots.
  const body = html.replace(/<(style|script)\b[\s\S]*?<\/\1>/g, '');
  for (const m of body.matchAll(/(?:data-en|data-da)="([^"]*)"|>([^<]+)</g)) { const text = m[1] ?? m[2]; if ((text.match(/ · /g) || []).length >= 2) fail(file, `[copy] middle-dot joined string: "${text.slice(0, 50)}"`); }

  // Focus, overflow, tap targets, motion.
  if (!/:focus-visible\{outline:[3-9]px solid/.test(css)) fail(file, '[focus] no 3px :focus-visible outline rule');
  if (!/html,body\{[^}]*overflow-x:clip/.test(css)) fail(file, '[overflow] no overflow-x: clip on html and body');
  if (/class="(lang|theme|menubtn)"/.test(html) && !/\.lang,\.theme,\.menubtn\{min-height:44px/.test(css)) fail(file, '[tap] nav buttons have no 44px minimum height');
  const outsideNoPref = css.replace(/@media\(prefers-reduced-motion:no-preference\)\{[^{}]*(\{[^{}]*\}[^{}]*)*\}/g, '');
  if (/scroll-behavior:\s*smooth/.test(outsideNoPref)) fail(file, '[motion] scroll-behavior: smooth outside a prefers-reduced-motion: no-preference block');
  if (/transition:|animation:/.test(css) && !/@media\(prefers-reduced-motion:reduce\)/.test(css)) fail(file, '[motion] transition or animation without a prefers-reduced-motion: reduce block');
}

for (const f of failures) console.log(f);
console.log(failures.length ? `design check: ${failures.length} failure(s)` : 'design check OK');
process.exit(failures.length ? 1 : 0);
