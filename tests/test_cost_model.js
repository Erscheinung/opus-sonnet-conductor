const assert = require('assert');
const { tierCost, compare } = require('../scripts/cost-model.js');
const { models, batchDiscount } = require('../data/pricing.json');
let n = 0;
const ok = (name, fn) => { fn(); n++; console.log('  ok  ' + name); };

ok('uncached input+output arithmetic', () => {
  // 1 MTok in @ $4 + 1 MTok out @ $20 on Opus 5.5
  assert.strictEqual(tierCost(models['opus-5-5'], { inputMTok: 1, outputMTok: 1, cacheHit: 0 }), 24);
});
ok('cache hit uses the 0.05x read price', () => {
  const c = tierCost(models['opus-5-5'], { inputMTok: 1, outputMTok: 0, cacheHit: 1 });
  assert.ok(Math.abs(c - 0.2) < 1e-9);
});
ok('batch halves cost', () => {
  const w = { inputMTok: 2, outputMTok: 1, cacheHit: 0 };
  assert.ok(Math.abs(tierCost(models['sonnet-5-5'], w, { batch: true }) - tierCost(models['sonnet-5-5'], w) * batchDiscount) < 1e-9);
});
ok('routing beats all-Opus on a read-heavy split', () => {
  const r = compare(models, { inputMTok: 10, outputMTok: 0.5, cacheHit: 0.9,
    shares: { read: 0.4, impl: 0.4, plan: 0.2 }, spawns: { read: 4, impl: 3 } });
  assert.ok(r.saving > 0.3, `saving ${r.saving}`);
});
ok('many cold starts can erase the saving (delegation is not free)', () => {
  const r = compare(models, { inputMTok: 0.05, outputMTok: 0.005, cacheHit: 0.9,
    shares: { read: 0.2, impl: 0.6, plan: 0.2 }, spawns: { read: 10, impl: 10 } });
  assert.ok(r.saving < 0, `saving ${r.saving}`);
});
ok('pricing file has the four tiers', () => {
  ['fable-5-2', 'opus-5-5', 'sonnet-5-5', 'haiku-5-5'].forEach((k) => assert.ok(models[k].input > 0));
});
console.log(`\n${n} passed`);
