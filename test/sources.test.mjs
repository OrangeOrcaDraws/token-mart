import test from 'node:test';
import assert from 'node:assert/strict';
import {collector} from '../scripts/sources.mjs';
import {aggregateReceipt} from '../sidecars/receipt_panel/receipt.mjs';
import {receiptText,receiptView} from '../sidecars/receipt_panel/card.mjs';
const pricedIds=['gpt-6.3-astra','gpt-6.2-astra','gpt-6-astra','gpt-6.1-sol','gpt-6.2-sol','gpt-6.1-terra'];
const timestamp='2026-11-03T02:00:00Z';
function rows(source,...items){
 const c=collector(source),s={id:'private'};
 for(const item of items)c.add({timestamp,...item},s);
 return c.result().records;
}
test('Codex ignores repeated counters, cached and reasoning tokens are subsets',()=>{
 const r={type:'event_msg',payload:{type:'token_count',info:{total_token_usage:{total_tokens:120},last_token_usage:{input_tokens:100,cached_input_tokens:90,output_tokens:20,reasoning_output_tokens:5}}}};
 const records=rows('codex',{type:'turn_context',payload:{model:'gpt-6.3-astra'}},r,r);
 assert.equal(records.length,1);
 assert.equal(records[0].processedTokens,120);
 assert.equal(records[0].totals.uncachedInputTokens,10);
});
test('Claude repeated assistant blocks retain the largest usage',()=>{
 const block=n=>({type:'assistant',message:{model:'claude-opus-5-5',id:'id',usage:{input_tokens:3,cache_creation_input_tokens:2,cache_read_input_tokens:5,output_tokens:n}}});
 const records=rows('claude',block(4),block(8),block(4));
 assert.equal(records.length,1);
 assert.equal(records[0].processedTokens,18);
});
test('DeepSeek and Pi cache reads are separate, Gemini CLI cached input is included',()=>{
 const deep=rows('deepseek',{type:'assistant/message',time:Date.parse(timestamp),data:{message:{id:'abc',source:{model:'deepseek-flash'}},usage:{inputTokens:10,outputTokens:20,cacheReadTokens:90}}});
 const pi=rows('pi',{message:{role:'assistant',model:'gpt-6',usage:{input:10,output:20,cacheRead:90}}});
 const gem=rows('gemini-cli',{type:'gemini',tokens:{input:100,cached:90,output:15,thoughts:5}});
 for(const [r] of [deep,pi,gem])assert.equal(r.processedTokens,120);
});
test('compact receipt preserves tokens and removes private labels',()=>{
 const items=Array.from({length:6},(_,i)=>({id:String(i),message:{role:'assistant',model:i?pricedIds[i]:'private/path',usage:{input:10,output:20}}}));
 const data=aggregateReceipt(rows('pi',...items),{range:'session',now:Date.parse(timestamp)});
 const text=receiptText(data,{brand:'PI',cashier:'GPT',character:true,lang:'en',theme:'konbini',compact:true,comment:'Hello!'}).join('\n');
 assert.match(text,/Other Models · 90/);
 assert.match(text,/TOTAL TOKENS · 180/);
 assert.match(text,/Hello!/);
 assert.doesNotMatch(text,/private|ANTIGRAVITY/);
});

import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
test('menu works before selecting a source, in all three languages',()=>{
 const cli=fileURLToPath(new URL('../scripts/receipt.mjs',import.meta.url));
 for(const [lang,word] of [['zh','按用量写一句（默认）'],['ja','利用量に合わせて一言（標準）'],['en','One line based on usage (default)']]){
   const menu=execFileSync(process.execPath,[cli,'--menu','--lang',lang],{encoding:'utf8'});
   assert(menu.includes(word));
   assert.equal(menu.match(/[①②③④⑤]/gu).length,5);
   assert(!menu.includes('Downloads'));
 }
});

import {scoreRecordPricing} from '../sidecars/receipt_panel/usage_reader.mjs';
test('OpenAI Standard context threshold counts cache and reprices the whole request',()=>{
 const quote=n=>scoreRecordPricing('gpt-6.3-astra',{uncachedInputTokens:n,cachedInputTokens:271000,cacheCreationTokens:0,outputTokens:100});
 assert.ok(Math.abs(quote(1000).costUsd-(8000+271000*.4+4000)/1e6)<1e-10);
 assert.ok(Math.abs(quote(1001).costUsd-(16016+271000*.8+6000)/1e6)<1e-10);
 assert.equal(scoreRecordPricing('codex-auto-review',{}).priced,false);
});
test('one ranking policy for all harnesses, independent of auto-review volume',()=>{
 const ids=['gpt-6.3-astra','gpt-6.2-astra','gpt-6-astra','gpt-6.1-sol','gpt-6.2-sol','gpt-6.1-terra','codex-auto-review'];
 const items=ids.map((model,i)=>({id:String(i),message:{role:'assistant',model,usage:{input:i===6?999:60-i,output:20}}}));
 const d=aggregateReceipt(rows('pi',...items),{range:'ytd',now:Date.parse(timestamp)});
 assert.equal(d.annual.topModel,'GPT 6.3 Astra');
 for(const brand of ['CODEX','CLAUDE CODE','ANTIGRAVITY','DEEPSEEK','PI','GEMINI CLI','OTHER']){
   const opt={theme:'konbini',brand,lang:'zh'};
   const compact=receiptView(d,{...opt,compact:true});
   const full=receiptView(d,{...opt,compact:false});
   assert.deepEqual(compact.models.map(m=>m.name),['GPT 6 Astra','GPT 6.3 Astra','GPT 6.2 Astra','其他模型','Codex 自动审查']);
   assert.equal(compact.models[3].tokens,'228');
   assert.equal(compact.models[4].tokens,'1,019');
   assert.equal(full.models.length,7);
   assert.equal(full.models.at(-1).name,'Codex 自动审查');
   assert.equal(compact.cost,full.cost);
 }
});
test('omit empty extra rows, preserve separate anonymous entries in full detail',()=>{
 for(const n of [0,1,2,3,4,6]) {
   const items=Array.from({length:n},(_,i)=>({id:String(i),message:{role:'assistant',model:pricedIds[i],usage:{input:10,output:20}}}));
   const d=aggregateReceipt(rows('pi',...items),{range:'session',now:Date.parse(timestamp)});
   const opts={lang:'en',theme:'journal',compact:true};
   const v=receiptView(d,opts);
   assert.equal(v.models.length,Math.min(n,4));
   assert.equal(v.models.some(m=>m.name==='Other Models'),n>3);
   assert.equal(receiptView(d,{...opts,compact:false}).models.length,n);
 }
 const hidden=['private/a','private/b'].map((model,i)=>({id:String(i),message:{role:'assistant',model,usage:{input:10,output:20}}}));
 const d=aggregateReceipt(rows('pi',...hidden),{range:'session',now:Date.parse(timestamp)});
 assert.deepEqual(receiptView(d,{theme:'journal',lang:'en',compact:false}).models.map(m=>m.name),['Unidentified model 1','Unidentified model 2']);
 assert.doesNotMatch(JSON.stringify(d),/private/);
});
