import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createReceiptServer } from '../sidecars/receipt_panel/main.mjs';
import { drawCard, receiptText, receiptView } from '../sidecars/receipt_panel/card.mjs';
import { awards, common, themes } from '../sidecars/receipt_panel/copy.mjs';
import { aggregateReceipt } from '../sidecars/receipt_panel/receipt.mjs';

const now = +new Date(2026, 11, 16, 16);
function sample(overrides = {}) {
  return {
    timestampMs: now - 60000, sessionId: 'private-id', rootSessionId: 'root-private-id',
    model: 'gemini-4-neon-high', processedTokens: 30_000,
    totals: { uncachedInputTokens: 4000, cachedInputTokens: 20_000, cacheCreationTokens: 1000, outputTokens: 5000 },
    costUsd: 0.3, cacheSavingsUsd: 0.1, priced: true,
    projects: ['Secret Workspace', '/Users/private/workspace', 'C:\\private', 'file:///Users/private'],
    title: 'Private title', ...overrides,
  };
}

test('calendar windows aggregate tokens, rates, cache, model lines, and root sessions', () => {
  const previous = +new Date(2026, 11, 15, 23, 59);
  const records = [sample(), sample({ timestampMs: previous, sessionId: 'worker' }), sample({ timestampMs: now + 1000 }),
    sample({ timestampMs: +new Date(2026, 11, 6, 16), model: 'claude-opus-5-5-high', rootSessionId: 'older' })];
  assert.equal(aggregateReceipt(records, { now }).totalTokens, 30_000);
  const data = aggregateReceipt(records, { range: '7d', now });
  assert.equal(data.totalTokens, 60_000);
  assert.equal(data.costUsd, 0.6);
  assert.equal(data.savingsUsd, 0.2);
  assert.equal(data.cacheHit, 0.8);
  assert.equal(data.activeSessions, 1);
  assert.equal(data.latest, now - 60000);
  assert.deepEqual(data.models, [{ name: 'Gemini 4 Neon High', tokens: 60_000, costUsd: 0.6, unpriced: 0 }]);
  const monthly = aggregateReceipt(records, { range: '30d', now });
  assert.equal(monthly.models[1].name, 'Claude Opus 5.5 high');
  assert.equal(monthly.activeSessions, 2);
});

test('latest session includes earlier turns and worker usage from the same root', () => {
  const records = [sample(), sample({ timestampMs: +new Date(2026, 8, 1), sessionId: 'worker' }),
    sample({ timestampMs: now - 120000, rootSessionId: 'other' })];
  const data = aggregateReceipt(records, { range: 'session', now });
  assert.equal(data.totalTokens, 60_000);
  assert.equal(data.activeSessions, 1);
  assert.equal(aggregateReceipt([sample({ timestampMs: now + 1 })], { range: 'session', now }).totalTokens, 0);
});

test('private fields are absent by default and opt-in exposes only folder names', () => {
  const records = [sample({ model: 'gemini-4-neon-/users/private/my-project' })];
  const payload = aggregateReceipt(records, { now });
  assert.equal(payload.models[0].name, null);
  assert.doesNotMatch(JSON.stringify(payload), /private|Secret Workspace|Private title|projects/);
  assert.deepEqual(aggregateReceipt(records, { now, showProjects: true }).projects, ['Secret Workspace']);
});

test('award precedence covers all six usage patterns', () => {
  const get = (records) => aggregateReceipt(records, { now }).awardKey;
  assert.equal(get([]), 'empty');
  assert.equal(get([sample({ timestampMs: +new Date(2026, 11, 16, 2) })]), 'night');
  assert.equal(get([sample()]), 'cache');
  const totals = { cachedInputTokens: 10, uncachedInputTokens: 100, cacheCreationTokens: 0 };
  assert.equal(get([sample({ totals })]), 'deep');
  assert.equal(get([sample({ totals, processedTokens: 1_000_000 })]), 'chef');
  assert.equal(get([sample({ totals, processedTokens: 1_000 })]), 'first');
});

function canvasText(data, settings) {
  const lines = [];
  const context = new Proxy({
    fillText: (line) => lines.push(line),
    measureText: (line) => ({ width: [...line].length * 7 }),
  }, { get: (obj, key) => obj[key] ?? (() => {}) });
  drawCard({ getContext: () => context }, data, settings, {});
  return lines.join('\n');
}

test('all themes keep card and text output in the selected language', () => {
  const fallback = { costUsd: 0, priced: false };
  const data = aggregateReceipt([
    sample(), sample({ ...fallback, model: 'antigravity-model-1533' }),
    sample({ ...fallback, model: 'Model #1533' }),
  ], { now });
  assert.equal(data.models.length, 3);
  assert.equal(data.models.filter(m=>m.name === null).reduce((s,m)=>s+m.tokens,0), 60_000);
  for (const theme of Object.keys(themes)) {
    for (const lang of Object.keys(common)) {
      const settings = { theme, lang, character: true, compact: true };
      for (const awardKey of Object.keys(awards)) {
        const viewData = { ...data, awardKey };
        for (const output of [canvasText(viewData, settings), receiptText(viewData, settings).join('\n')]) {
          assert.ok(output.includes(themes[theme][lang].title));
          assert.ok(output.includes(common[lang].otherModel));
          assert.ok(output.includes(awards[awardKey][lang].stamp));
          for (const other of Object.keys(common).filter((key) => key !== lang)) {
            // Brand names and short strings can be shared by several locales.
            if (!themes[theme][lang].title.includes(themes[theme][other].title))
              assert.ok(!output.includes(themes[theme][other].title));
            if (!common[lang].character.includes(common[other].character))
              assert.ok(!output.includes(common[other].character));
            if (awards[awardKey][lang].comment !== awards[awardKey][other].comment)
              assert.ok(!output.includes(awards[awardKey][other].comment));
          }
          assert.doesNotMatch(output, /orange\s+orca|@OrangeOrcaDraws|model #1533|antigravity-model-1533/i);
          if (lang === 'en') assert.doesNotMatch(output, /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u);
          if (lang === 'zh') assert.doesNotMatch(output, /[\p{Script=Hiragana}\p{Script=Katakana}]/u);
        }
      }
    }
  }
});

test('personal signature, optional credit and confirmed coverage drive the actual card', () => {
  const data = aggregateReceipt([sample()], { now });
  for (const theme of Object.keys(themes)) {
    const options = { theme, lang: 'en', character: true };
    assert.equal(receiptView(data, options).owner, '');
    const anonymous = canvasText(data, options);
    assert.doesNotMatch(anonymous, /agy-receipt|\$0\.00.*EXTRA CHARGE/i);
    assert.ok(!anonymous.includes(themes[theme].en.paidUnknown));
    const settings = { ...options, ownerName: '@abcdefghijklmnopqrstuvwEXTRA', showCredit: true, covered: true };
    const signed = canvasText(data, settings);
    assert.ok(signed.includes('@abcdefghijklmnopqrstuvw'));
    assert.doesNotMatch(signed, /wEXTRA/);
    assert.match(signed, /agy-receipt/);
    assert.equal(receiptView(data, settings).payment, themes[theme].en.paid);
  }
  for (const file of ['index.html', 'card.mjs', 'app.mjs', 'copy.mjs']) {
    const source = readFileSync(new URL(`../sidecars/receipt_panel/${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /orange\s+orca|@OrangeOrcaDraws/i);
  }
});

test('HTTP API validates ranges, strips private data, serves PNG, and redacts errors', async (t) => {
  let requested;
  let fail = false;
  const server = createReceiptServer((options) => {
    if (fail) throw new Error('/Users/private/database');
    requested = options;
    return { records: [sample({ timestampMs: Date.now() - 1000 })], files: 1, errors: 0 };
  }).listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  const response = await fetch(base + '/api/receipt?range=7d');
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  const payload = await response.json();
  assert.equal(payload.totalTokens, 30_000);
  assert.equal(payload.ok, true);
  assert.deepEqual(requested, { showProjects: false });
  assert.doesNotMatch(JSON.stringify(payload), /private|Secret Workspace/);

  const visible = await fetch(base + '/api/receipt?showProjects=1');
  assert.deepEqual((await visible.json()).projects, ['Secret Workspace']);
  assert.equal((await fetch(base + '/api/receipt?range=bad')).status, 400);
  assert.equal((await fetch(base + '/api/receipt', { method: 'POST' })).status, 405);
  const asset = await fetch(base + '/assets/gemini-chibi.png');
  assert.equal(asset.headers.get('content-type'), 'image/png');
  assert.equal(Buffer.from(await asset.arrayBuffer()).subarray(1, 4).toString(), 'PNG');
  fail = true;
  const error = await fetch(base + '/api/receipt');
  assert.equal(error.status, 503);
  assert.doesNotMatch(await error.text(), /Users|private/);
});

import { lines, tips, labels, checkout } from '../sidecars/receipt_panel/checkout.mjs';

test('local calendar year, leap day, ties, first/last records and 05:00 boundary', () => {
  const at = (...parts) => sample({ timestampMs:+new Date(...parts) });
  const rows = [at(2025,0,1), at(2024,11,31,23,59,59,999), at(2024,1,29,5),
    at(2024,0,1,0), at(2024,1,29,4,59), at(2023,11,31), sample({timestampMs:now+1})];
  const data = aggregateReceipt(rows,{range:'2024',now});
  assert.deepEqual(data.years,[2025,2024,2023]);
  assert.equal(data.totalTokens,120000);
  assert.equal(data.earliest,+new Date(2024,0,1));
  assert.equal(data.latest,+new Date(2025,0,1)-1);
  assert.deepEqual(data.annual,{year:2024,activeDays:3,nightTokens:60000,
    peakDay:['2024-02-29',60000],peakMonth:['2024-02',60000],topModel:'Gemini 4 Neon High'});
  const ytd=aggregateReceipt([...rows,sample({timestampMs:now})],{range:'ytd',now});
  assert.equal(ytd.end,now);
  assert.equal(ytd.totalTokens,30000);
  assert.throws(()=>aggregateReceipt([],{range:'2026',now}),RangeError);
  assert.equal(aggregateReceipt([],{range:'ytd',now}).annual.peakDay,null);
});

test('partial prices, anonymous model aggregation and unpriced-only receipts',()=>{
  const unknown=model=>sample({model,priced:false,costUsd:0,cacheSavingsUsd:0});
  const data=aggregateReceipt([unknown('secret1'),unknown('secret2'),sample({processedTokens:40000})],{now,range:'ytd'});
  assert.equal(data.annual.topModel,'Gemini 4 Neon High');
  for(const lang of Object.keys(labels)){
    const settings={theme:'konbini',lang,character:true};
    const output=receiptText(data,settings);
    assert(output.some(line=>line.includes(labels[lang].partial)));
    assert(!output.join('').includes('secret'));
    assert(!output.includes(themes.konbini[lang].estimate));
    assert.equal(receiptView(aggregateReceipt([unknown('x')],{now}),settings).cost, common[lang].unpriced);
    assert.equal(receiptView(aggregateReceipt([],{now}),{...settings,covered:true}).paid,false);
  }
});

test('localized lines and tips stay consistent across exports without changing costs',()=>{
  for(const rows of Object.values(lines)){
    assert(rows.length>=5);
    for(const row of rows) assert.equal(row.split('|').filter(Boolean).length,3);
  }
  const data=aggregateReceipt([sample()],{now,range:'ytd'});
  for(const lang of Object.keys(labels)) for(const tip of tips){
    const options={theme:'midnight',lang,tip,character:true};
    const v=receiptView(data,options);
    assert.equal(v.cost,receiptView(data,{...options,tip:''}).cost);
    assert.equal(v.award.comment,checkout(data,lang,tip).comment);
    assert(receiptText(data,options).includes(v.award.comment));
    assert(canvasText(data,options).includes(v.tip));
    assert(!v.paid);
  }
});

test('desktop panel script runs as classic JavaScript without module imports',async t=>{
  const server=createReceiptServer().listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>server.close());
  const base='http://127.0.0.1:'+server.address().port;
  assert.match(await (await fetch(base)).text(), /defer src=".\/panel.js"/);
  const js=await (await fetch(base+'/panel.js')).text();
  assert.match(js,/function drawCard/);
  assert.doesNotThrow(()=>new Function(js));
});

test('no-comment keeps cashier and tip, suppresses both text and canvas dialogue',()=>{
  const data=aggregateReceipt([sample()],{now});
  for(const lang of Object.keys(common))for(const theme of Object.keys(themes)){
    const options={theme,lang,character:true,cashier:'GPT',tip:'pat',noComment:true};
    const v=receiptView(data,options);
    assert.equal(v.award.comment,'');
    for(const output of [receiptText(data,options).join('\n'),canvasText(data,options)]){
      assert(output.includes('GPT'));
      assert(output.includes(v.tip));
      assert(!output.includes(checkout(data,lang,'pat').comment));
    }
  }
});

test('both views rank cumulative estimated USD before rounding, never token volume or service activity',()=>{
 const item=(model,costUsd,processedTokens,priced=true)=>sample({model,costUsd,processedTokens,priced});
 const d=aggregateReceipt([
   item('gpt-6.1-terra',1,500000),item('gpt-6.3-astra',2.002,10),
   item('gpt-6.2-sol',1.004,50),item('gpt-6.2-sol',1,20),
   item('gpt-6-astra',1.5,30),item('gpt-999',0,1000000,false),
   item('codex-auto-review',0,2000000,false)
 ],{range:'ytd',now});
 const opts={theme:'konbini',lang:'zh'};
 const compact=receiptView(d,{...opts,compact:true});
 const full=receiptView(d,{...opts,compact:false});
 assert.deepEqual(compact.models.map(m=>m.name),['GPT 6.2 Sol','GPT 6.3 Astra','GPT 6 Astra','其他模型','Codex 自动审查']);
 assert.deepEqual(full.models.map(m=>m.name),['GPT 6.2 Sol','GPT 6.3 Astra','GPT 6 Astra','GPT 6.1 Terra','GPT 999','Codex 自动审查']);
 assert.equal(compact.models[3].tokens,'1,500,000');
 assert.equal(compact.cost,full.cost);
 assert.equal(d.annual.topModel,'GPT 999');
});

test('all seven menus, panels and printable themes include localized fields',async()=>{
  const {menu}=await import('../scripts/menu.mjs')
  const html=readFileSync(new URL('../sidecars/receipt_panel/index.html',import.meta.url),'utf8')
  const data=aggregateReceipt([sample()],{now,range:'ytd'})
  for(const lang of ['en','zh','zh-Hant','ja','ko','es','pt-BR']){
    assert.ok(html.includes('data-lang="'+lang+'"'))
    assert.ok(menu[lang].includes('⑤'))
    for(const key of Object.keys(common.en))assert.ok(common[lang][key],key)
    for(const theme of Object.keys(themes)){
      for(const key of Object.keys(themes[theme].en))assert.ok(themes[theme][lang][key],key)
      const settings={lang,theme,character:true,covered:true,tip:'coffee'}
      assert.doesNotMatch(receiptText(data,settings).join(' '),/undefined|NaN/)
      assert.ok(canvasText(data,settings).includes(labels[lang].choices[5]))
    }
  }
})
