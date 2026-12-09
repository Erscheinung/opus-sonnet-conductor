#!/usr/bin/env node
// Pure cost model shared by the CLI, the unit test and the GitHub Pages calculator
// (build-pages.js inlines this file into the site). Prices live in data/pricing.json.
//
// workload: { inputMTok, outputMTok, cacheHit (0..1) } for one tier.
// Cache writes are ignored (they are small next to reads in long agent loops); the
// calculator says so. Batch (x0.5) does not apply to interactive Claude Code sessions.

function tierCost(price, w, opts = {}) {
  const hit = Math.min(1, Math.max(0, w.cacheHit || 0));
  const inCost = w.inputMTok * ((1 - hit) * price.input + hit * price.cacheRead);
  const outCost = w.outputMTok * price.output;
  return (inCost + outCost) * (opts.batch ? 0.5 : 1);
}

// plan: [{ model, inputMTok, outputMTok }] — cacheHit is applied to every tier,
// except `coldStartMTok` per spawn which is always uncached (the first call of a
// fresh subagent: system prompt + tool schemas + brief).
function planCost(models, plan, cacheHit, opts = {}) {
  let total = 0;
  const rows = plan.map((t) => {
    const price = models[t.model];
    const spawns = t.spawns || 0;
    const cold = spawns * (t.coldStartMTok || 0.012);
    const c = tierCost(price, { inputMTok: t.inputMTok - 0, outputMTok: t.outputMTok, cacheHit }, opts)
      + tierCost(price, { inputMTok: cold, outputMTok: 0, cacheHit: 0 }, opts);
    total += c;
    return { model: t.model, cost: c };
  });
  return { total, rows };
}

// Split a total workload across tiers by share. Returns the all-Opus baseline and
// the routed plan so callers can compare. shares: { read, impl, plan } sum to 1.
function compare(models, { inputMTok, outputMTok, cacheHit, shares, spawns }, opts = {}) {
  const s = shares;
  const baseline = planCost(models, [{ model: 'opus-5-5', inputMTok, outputMTok }], cacheHit, opts);
  const routed = planCost(models, [
    { model: 'haiku-5-5',  inputMTok: inputMTok * s.read, outputMTok: outputMTok * s.read, spawns: spawns.read },
    { model: 'sonnet-5-5', inputMTok: inputMTok * s.impl, outputMTok: outputMTok * s.impl, spawns: spawns.impl },
    { model: 'opus-5-5',   inputMTok: inputMTok * s.plan, outputMTok: outputMTok * s.plan },
  ], cacheHit, opts);
  return { baseline, routed, saving: 1 - routed.total / baseline.total };
}

if (typeof module !== 'undefined') module.exports = { tierCost, planCost, compare };

if (typeof require !== 'undefined' && require.main === module) {
  const models = require('../data/pricing.json').models;
  const a = Object.fromEntries(process.argv.slice(2).map((x) => x.replace(/^--/, '').split('=')));
  const r = compare(models, {
    inputMTok: +(a.input || 10), outputMTok: +(a.output || 0.5), cacheHit: +(a.cache || 0.9),
    shares: { read: +(a.read || 0.4), impl: +(a.impl || 0.4), plan: +(a.plan || 0.2) },
    spawns: { read: +(a.readSpawns || 4), impl: +(a.implSpawns || 3) },
  });
  console.log(`all-Opus  $${r.baseline.total.toFixed(2)}\nrouted    $${r.routed.total.toFixed(2)}  (${(r.saving * 100).toFixed(0)}% saved)`);
}
