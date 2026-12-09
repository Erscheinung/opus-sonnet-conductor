#!/usr/bin/env node
// Generates the README/site diagrams (docs/*.svg) from data/pricing.json so the
// numbers can never drift from the cost model. Pure string building, no deps.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const P = require('../data/pricing.json');

const C = { opus: '#4f46e5', opusD: '#312e81', sonnet: '#ea580c', sonnetD: '#9a3412', haiku: '#10b981', haikuD: '#047857',
  violet: '#7c3aed', amber: '#64748b', cyan: '#0891b2', cyanD: '#155e75', ink: '#0f172a', ink2: '#475569', mute: '#94a3b8', line: '#d8dee9', card: '#ffffff', bg: '#f6f7fb' };
const FONT = `-apple-system,BlinkMacSystemFont,'Inter','Segoe UI',Helvetica,Arial,sans-serif`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 14}" font-weight="${o.weight || 400}" fill="${o.fill || C.ink}" text-anchor="${o.anchor || 'start'}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.italic ? ' font-style="italic"' : ''}>${esc(s)}</text>`;
const rr = (x, y, w, h, r, fill, stroke, sw = 1, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${stroke ? `stroke="${stroke}" stroke-width="${sw}"` : ''} ${extra}/>`;
const defs = () => `<defs>
<filter id="sh" x="-10%" y="-10%" width="125%" height="135%"><feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#0f172a" flood-opacity=".14"/></filter>
<filter id="sh2" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#0f172a" flood-opacity=".10"/></filter>
${[['gO', '#6366f1', C.opusD], ['gS', '#f97316', C.sonnetD], ['gH', '#34d399', C.haikuD], ['gV', '#22b8d4', C.cyanD]].map(([id, a, b]) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')}
<pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#cbd5e1"/></pattern>
${[['aS', C.ink2], ['aO', C.opus], ['aH', C.haikuD], ['aSo', C.sonnetD], ['aV', C.cyan], ['aG', C.amber]].map(([id, c]) =>
  `<marker id="${id}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M1 1.5L9 5L1 8.5z" fill="${c}"/></marker>`).join('')}
</defs>`;
const svg = (w, h, body, title, desc) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="${FONT}" role="img" aria-labelledby="t d"><title id="t">${esc(title)}</title><desc id="d">${esc(desc)}</desc>
${defs()}
${rr(0, 0, w, h, 18, C.bg, C.line)}${rr(0, 0, w, h, 18, 'url(#dots)')}
${body}
</svg>
`;
const pill = (x, y, w, label, fill, color = '#fff') => `${rr(x, y, w, 24, 12, fill)}${t(x + w / 2, y + 16.5, label, { size: 12, weight: 700, fill: color, anchor: 'middle' })}`;
const m = P.models;
const money = (n) => (n < 1 ? '$' + n.toFixed(2) : '$' + n);

// ---------------------------------------------------------------- architecture
function architecture() {
  const W = 1200, H = 700; let b = '';
  b += t(40, 46, 'ARCHITECTURE', { size: 12, weight: 800, fill: C.mute, ls: 2.5 });
  b += t(40, 74, 'One router session, three tiers, every spawn checked', { size: 24, weight: 800 });

  // route-guard gate (arrows cross it; text sits in the free middle gap)
  b += rr(552, 108, 170, 372, 22, '#eef1f6', '#94a3b8', 1.5, 'stroke-dasharray="7 6"');
  b += t(637, 130, 'route-guard', { size: 15, weight: 800, fill: '#334155', anchor: 'middle' });
  b += t(637, 146, 'PreToolUse hook', { size: 11.5, fill: '#64748b', anchor: 'middle' });
  ['Names the tier', 'Blocks opus / inherit', 'Asks before fan-out', 'Logs every decision'].forEach((s, i) => {
    b += `<circle cx="578" cy="${250 + i * 24}" r="4" fill="#64748b"/>` + t(590, 254 + i * 24, s, { size: 12.5, fill: '#334155' });
  });

  // You
  b += rr(40, 262, 120, 56, 28, '#fff', C.line, 1.5, 'filter="url(#sh2)"') + t(100, 296, 'You', { size: 16, weight: 700, anchor: 'middle' });
  b += `<path d="M160 290 H212" stroke="${C.ink2}" stroke-width="2.5" fill="none" marker-end="url(#aS)"/>`;

  // Opus
  b += rr(216, 130, 300, 340, 22, 'url(#gO)', null, 0, 'filter="url(#sh)"');
  b += t(242, 172, 'OPUS SESSION', { size: 11.5, weight: 800, fill: '#c7d2fe', ls: 2 });
  b += t(242, 206, 'Plan  ·  decide', { size: 22, weight: 800, fill: '#fff' });
  b += t(242, 234, 'synthesize', { size: 22, weight: 800, fill: '#fff' });
  b += t(242, 276, 'Diagnoses, architects, writes briefs.', { size: 13.5, fill: '#e0e7ff' });
  b += t(242, 298, 'Keeps its own context small.', { size: 13.5, fill: '#e0e7ff' });
  b += t(242, 320, 'Never re-reads a worker transcript.', { size: 13.5, fill: '#e0e7ff' });
  b += pill(242, 418, 208, `${money(m['opus-5-5'].input)} in · ${money(m['opus-5-5'].output)} out / MTok`, 'rgba(255,255,255,.2)');

  // Workers
  const card = (y, grad, ink, label, title, l1, l2, price) =>
    rr(790, y, 370, 164, 22, `url(#${grad})`, null, 0, 'filter="url(#sh)"') +
    t(814, y + 34, label, { size: 11.5, weight: 800, fill: ink, ls: 2 }) +
    t(814, y + 64, title, { size: 19, weight: 800, fill: '#fff' }) +
    t(814, y + 88, l1, { size: 13.5, fill: '#fff' }) + t(814, y + 106, l2, { size: 13.5, fill: '#fff' }) +
    pill(814, y + 164 - 40, 220, price, 'rgba(255,255,255,.22)');
  b += card(110, 'gH', '#d1fae5', 'TIER 1  ·  READ', 'haiku-reader', 'Locate, map, summarize.', 'Read-only. Low effort.', `${money(m['haiku-5-5'].input)} in · ${money(m['haiku-5-5'].output)} out / MTok`);
  b += card(320, 'gS', '#ffedd5', 'TIER 2  ·  IMPLEMENT', 'sonnet-worker  /  -lite', 'Bounded edits, binary pass gate.', 'High / medium effort.', `${money(m['sonnet-5-5'].input)} in · ${money(m['sonnet-5-5'].output)} out / MTok`);

  // straight arrows: brief out (solid), report back (dashed)
  const brief = (y, lab) => `<path d="M520 ${y} H784" stroke="${C.opus}" stroke-width="3" fill="none" marker-end="url(#aO)"/>` + t(637, y - 9, lab, { size: 12, weight: 700, fill: C.opusD, anchor: 'middle' });
  const rep = (y, col, mk) => `<path d="M786 ${y} H522" stroke="${col}" stroke-width="2.2" stroke-dasharray="6 5" fill="none" marker-end="url(#${mk})"/>` + t(637, y + 17, 'report, under 150 words', { size: 11.5, italic: true, fill: col, anchor: 'middle' });
  b += brief(176, 'minimal brief') + rep(218, C.haikuD, 'aH');
  b += brief(372, 'minimal brief') + rep(414, C.sonnetD, 'aSo');

  // checkpoint store
  const cx = 216, cy = 512;
  b += `<path d="M${cx} ${cy + 14} v60 a150 14 0 0 0 300 0 v-60" fill="#e6f6fa" stroke="${C.cyan}" stroke-width="2"/>`;
  b += `<ellipse cx="${cx + 150}" cy="${cy + 14}" rx="150" ry="14" fill="#f3fbfd" stroke="${C.cyan}" stroke-width="2"/>`;
  b += t(cx + 150, cy + 54, 'Checkpoints', { size: 15, weight: 800, fill: C.cyanD, anchor: 'middle' });
  b += t(cx + 150, cy + 73, 'beads or CHECKPOINT.md  ·  one per task', { size: 12, fill: C.cyanD, anchor: 'middle' });
  b += `<path d="M366 470 V494" stroke="${C.cyan}" stroke-width="2.5" fill="none" marker-end="url(#aV)"/>`;

  // budget strip
  b += rr(40, 636, 1120, 44, 22, '#fff', C.line, 1.5, 'filter="url(#sh2)"');
  b += `<circle cx="68" cy="658" r="7" fill="${C.haiku}"/>`;
  b += t(86, 663, 'Budget hook', { size: 13, weight: 800 }) + t(180, 663, 'live provider spend injected every turn  ·  soft daily cap: checkpoint, surface, hold (never kills the session)', { size: 13, fill: C.ink2 });
  return svg(W, H, b, 'Architecture', 'The Opus session sends minimal briefs through the route-guard hook to Haiku reader and Sonnet worker subagents; each returns a short report; progress is saved in checkpoints; a budget hook watches spend.');
}

// ---------------------------------------------------------------- cost + effort
function cost() {
  const W = 1200, H = 470; let b = '';
  b += t(40, 46, 'COST MODEL', { size: 12, weight: 800, fill: C.mute, ls: 2.5 });
  b += t(40, 74, 'Reads are cheap on Haiku. Effort is a dial, not a default.', { size: 24, weight: 800 });
  b += rr(30, 100, 560, 340, 16, C.card, C.line, 1, 'filter="url(#sh2)"');
  b += rr(610, 100, 560, 340, 16, C.card, C.line, 1, 'filter="url(#sh2)"');

  // Left: output price bars, log-ish (sqrt) scale for legibility with a real-scale tick row
  b += t(54, 134, 'Output price, USD per million tokens', { size: 14, weight: 800 });
  b += t(54, 153, 'Bar length is true to scale; Haiku is 1/40 of Opus.', { size: 12, fill: C.ink2 });
  const rows = [['fable-5-2', '#7c3aed'], ['opus-5-5', C.opus], ['sonnet-5-5', C.sonnet], ['haiku-5-5', C.haiku]];
  const max = Math.max(...rows.map(([k]) => m[k].output)), x0 = 160, bw = 330;
  rows.forEach(([k, col], i) => {
    const y = 186 + i * 58, w = Math.max(5, (m[k].output / max) * bw);
    b += t(54, y + 21, m[k].label, { size: 14, weight: 700 });
    b += rr(x0, y, bw, 30, 8, '#eef2f7') + rr(x0, y, w, 30, 8, col);
    b += t(Math.min(x0 + w + 10, x0 + bw - 4), y + 21, money(m[k].output), { size: 14, weight: 800, fill: w > 250 ? '#fff' : C.ink, anchor: w > 250 ? 'end' : 'start' }).replace(`x="${Math.min(x0 + w + 10, x0 + bw - 4)}"`, `x="${w > 250 ? x0 + w - 10 : x0 + w + 10}"`);
  });
  b += rr(54, 410 - 4, 510, 0, 0, 'none');
  b += t(54, 424, `Cache reads: ${money(m['opus-5-5'].cacheRead)} / ${money(m['sonnet-5-5'].cacheRead)} / ${money(m['haiku-5-5'].cacheRead)} per MTok input (Opus / Sonnet / Haiku)`, { size: 12, fill: C.ink2 });

  // Right: effort curve
  const pts = P.effortSweep.points;
  b += t(634, 134, 'Opus 5.5 effort sweep, SWE-bench Pro subset', { size: 14, weight: 800 });
  b += t(634, 153, 'Tasks solved vs cost per task (Anthropic-internal, directional)', { size: 12, fill: C.ink2 });
  const L = 680, R = 1140, T = 176, B = 366;
  const xs = (c) => L + (c / 0.8) * (R - L), ys = (s) => B - ((s - 84) / (98 - 84)) * (B - T);
  for (let v = 84; v <= 98; v += 2) b += `<line x1="${L}" x2="${R}" y1="${ys(v)}" y2="${ys(v)}" stroke="#e5eaf0"/>` + t(L - 10, ys(v) + 4, v + '%', { size: 11, fill: C.mute, anchor: 'end' });
  for (let c = 0; c <= 0.8; c += 0.2) b += t(xs(c), B + 20, '$' + c.toFixed(2), { size: 11, fill: C.mute, anchor: 'middle' });
  const path = pts.map((p, i) => (i ? 'L' : 'M') + xs(p.costPerTask).toFixed(1) + ' ' + ys(p.solved).toFixed(1)).join(' ');
  b += `<path d="${path} L ${xs(pts[3].costPerTask)} ${B} L ${xs(pts[0].costPerTask)} ${B} Z" fill="${C.opus}" fill-opacity=".09"/>`;
  b += `<path d="${path}" fill="none" stroke="${C.opus}" stroke-width="3" stroke-linejoin="round"/>`;
  pts.forEach((p) => {
    const x = xs(p.costPerTask), y = ys(p.solved);
    b += `<circle cx="${x}" cy="${y}" r="7" fill="${p.default ? C.sonnet : C.opus}" stroke="#fff" stroke-width="3"/>`;
    const left = p.effort === 'xhigh', ax = left ? 'end' : 'start', dx = left ? -14 : 14, dy = p.effort === 'low' || p.default ? 24 : -14;
    b += t(x + dx, y + dy, `${p.effort}${p.default ? ' (default)' : ''}  ${p.solved}%`, { size: 12.5, weight: 700, anchor: ax });
  });
  b += rr(634, 402, 512, 28, 14, '#e8f7ee') + t(890, 421, 'Low effort + re-run failures at high: about 40% cheaper, same pass rate', { size: 12, weight: 700, fill: '#065f2c', anchor: 'middle' });
  return svg(W, H, b, 'Cost model', 'Output price per model, and Opus 5.5 accuracy against cost across effort levels.');
}

// ---------------------------------------------------------------- lifecycle (sequence)
function lifecycle() {
  const W = 1200, H = 560; let b = '';
  b += t(40, 46, 'LIFECYCLE', { size: 12, weight: 800, fill: C.mute, ls: 2.5 });
  b += t(40, 74, 'One delegated task, end to end', { size: 24, weight: 800 });
  const lanes = [['You', 130, C.ink2], ['Opus', 360, C.opus], ['route-guard', 590, C.amber], ['Worker', 820, C.sonnet], ['Checkpoint', 1050, C.cyan]];
  lanes.forEach(([n, x, col]) => {
    b += rr(x - 70, 100, 140, 38, 19, col, null, 0, 'filter="url(#sh2)"') + t(x, 124, n, { size: 14, weight: 800, fill: '#fff', anchor: 'middle' });
    b += `<line x1="${x}" x2="${x}" y1="138" y2="528" stroke="${C.line}" stroke-width="2" stroke-dasharray="3 6"/>`;
  });
  const X = Object.fromEntries(lanes.map(([n, x]) => [n, x]));
  const msg = (n, from, to, y, label, sub, col, dashed, mk) => {
    const a = X[from], c = X[to], dir = c > a ? 1 : -1, x1 = a + 6 * dir, x2 = c - 6 * dir;
    return `<path d="M${x1} ${y} H${x2}" stroke="${col}" stroke-width="2.5" ${dashed ? 'stroke-dasharray="7 5"' : ''} marker-end="url(#${mk})"/>` +
      `<circle cx="${Math.min(a, c) + 30}" cy="${y - 16}" r="11" fill="${col}"/>` + t(Math.min(a, c) + 30, y - 11.5, n, { size: 12, weight: 800, fill: '#fff', anchor: 'middle' }) +
      t(Math.min(a, c) + 50, y - 12, label, { size: 13.5, weight: 700 }) + (sub ? t(Math.min(a, c) + 50, y + 18, sub, { size: 12, fill: C.ink2 }) : '');
  };
  b += msg(1, 'You', 'Opus', 176, 'Ask for a change', '', C.ink2, false, 'aS');
  b += msg(2, 'Opus', 'route-guard', 232, 'Spawn: brief + outcome + pass gate', 'minimal brief, never the full transcript', C.opus, false, 'aO');
  b += msg(3, 'route-guard', 'Worker', 292, 'Tier forced (sonnet-worker), fan-out checked', 'a 2nd parallel spawn pauses for your OK', C.amber, false, 'aG');
  b += `${rr(760, 316, 120, 50, 12, '#fff', C.sonnet, 2, 'filter="url(#sh2)"')}${t(820, 337, 'Edit + run', { size: 13, weight: 800, anchor: 'middle' })}${t(820, 355, 'pass gate', { size: 12, fill: C.ink2, anchor: 'middle' })}`;
  b += msg(4, 'Worker', 'Opus', 410, 'Report: changes, files, validation, risks', 'under 150 words', C.sonnetD, true, 'aSo');
  b += msg(5, 'Opus', 'Checkpoint', 466, 'Record one checkpoint', 'resume later without re-reading anything', C.cyan, false, 'aV');
  b += msg(6, 'Opus', 'You', 512, 'Synthesize and answer', '', C.ink2, true, 'aS');
  return svg(W, H, b, 'Lifecycle', 'Sequence of a delegated task: request, brief through route-guard, worker implementation against a pass gate, short report, checkpoint, answer.');
}

fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
for (const [n, f] of [['architecture', architecture], ['cost', cost], ['lifecycle', lifecycle]]) {
  fs.writeFileSync(path.join(root, 'docs', n + '.svg'), f());
  console.log('wrote docs/' + n + '.svg');
}
