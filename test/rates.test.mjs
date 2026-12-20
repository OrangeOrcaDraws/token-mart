import test from 'node:test';
import assert from 'node:assert/strict';
import {liteRate,parseRates} from '../sidecars/receipt_panel/rates.mjs';
import {scoreRecordPricing as score} from '../sidecars/receipt_panel/usage_reader.mjs';

const sample={uncachedInputTokens:1000,outputTokens:200,cachedInputTokens:2000,cacheCreationTokens:100};
test('snapshot handles bare and qualified provider IDs without guessing endpoints',()=>{
 assert.equal(liteRate('claude-fable-5-2',0).outPerM,40);
 assert.equal(liteRate('anthropic/claude-fable-5-2',0).cwPerM,10);
 assert.equal(liteRate('deepseek/deepseek-flash',0).crPerM,.006);
 assert.equal(liteRate('deepseek-flash',0).inPerM,.3);
 assert.equal(liteRate('gemini-3.8-flash',0).inPerM,.75);
 assert.equal(liteRate('private/gpt-6.3-astra',0),null);
 assert.equal(score('gemini-4-neon-d',sample).priced,false);
 assert.equal(score('antigravity-model-1532',sample).priced,false);
});
test('thresholds and per-million conversion include cache rates',()=>{
 assert.equal(liteRate('gemini-2.5-pro',200000).inPerM,1.25);
 assert.equal(liteRate('gemini-2.5-pro',200001).inPerM,2.5);
 assert.ok(Math.abs(score('claude-fable-5-2',sample).costUsd-.0174)<1e-10);
 assert.equal(score('claude-haiku-5-5',{...sample,uncachedInputTokens:99000}).costUsd,
   99000/1e6*.5+2000/1e6*.05+100/1e6*.625+200/1e6*2.5);
});
test('one-shot rates cannot replace known rates or fill private service IDs',()=>{
 const rates=parseRates('{"gpt-999-sol":[2,10,0.1,2.5],"gpt-6.2-sol":[0,0,0,0]}');
 assert.equal(score('gpt-999-sol',sample,rates).priced,true);
 assert.equal(score('gpt-999-sol',sample).priced,false);
 assert.equal(score('gpt-6.2-sol',sample,rates).costUsd,score('gpt-6.2-sol',sample).costUsd);
 for(const key of ['codex-auto-review','antigravity-model-123']) assert.throws(()=>parseRates(JSON.stringify({[key]:[1,2,3,4]})));
 assert.throws(()=>parseRates('{"x1":[-1,5,1,2]}'));
 assert.equal(score('gpt-999-sol',sample,parseRates('{"gpt-999-sol":[2,10,null,null]}')).priced,false);
});
