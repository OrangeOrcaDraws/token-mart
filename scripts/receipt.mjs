import { parseArgs } from 'node:util';
import { join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { readFileSync, writeFileSync, existsSync, mkdirSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { parseRates } from '../sidecars/receipt_panel/rates.mjs';
import { scoreRecordPricing } from '../sidecars/receipt_panel/usage_reader.mjs';
import { load, sources } from './sources.mjs';
import { aggregateReceipt } from '../sidecars/receipt_panel/receipt.mjs';
import { tips } from '../sidecars/receipt_panel/checkout.mjs';
import { receiptText } from '../sidecars/receipt_panel/card.mjs';

const strings='source range lang theme tip cashier holiday name comment out chrome as-of rates'.split(' ');
const switches='audit menu no-comment summary full covered html-only help'.split(' ');
const {values:v}=parseArgs({options:Object.fromEntries([...strings,...switches].map(k=>[k,{type:strings.includes(k)?'string':'boolean'}]))});
if(v.menu){
 const {menu}=await import('./menu.mjs');
 console.log(menu[pick(v.lang||'en',Object.keys(menu))]);
 process.exit();
}
if(v['no-comment'] && v.comment)throw Error('Choose either --comment or --no-comment');
if(v.help){
 console.log('node scripts/receipt.mjs --source '+sources.join('|')+' --range today|7d|30d|session|ytd|YYYY --lang en|zh|zh-Hant|ja|ko|es|pt-BR --theme konbini|journal|midnight --cashier auto|Gemini|GPT|Claude|DeepSeek|Grok|Qwen|off --holiday auto|xmas|none --tip '+tips.slice(1).join('|')+' --name NAME --comment LINE --no-comment --menu --audit --rates JSON --as-of ISO_TIMESTAMP --full --covered --summary --html-only --out FOLDER');
 process.exit();
}
function pick(value,choices) {
 if(!choices.includes(value))throw Error('Choose '+choices.join(' / '));
 return value;
}
const source=pick(v.source,sources);
const range=v.range||'today';
const lang=pick(v.lang||'en',['en','zh','zh-Hant','ja','ko','es','pt-BR']);
const theme=pick(v.theme||'konbini',['konbini','journal','midnight']);
const tip=pick(v.tip||'',tips);
const cashier=pick(v.cashier||'auto',['auto','Gemini','GPT','Claude','DeepSeek','Grok','Qwen','off']);
const holiday=pick(v.holiday||'auto',['auto','xmas','none']);
const comment=v.comment?.replace(/\s+/g,' ').trim();
if(comment && [...comment].length>(['en','es','pt-BR'].includes(lang)?54:26))throw Error('Shorten the cashier line');
const now = v['as-of'] ? Date.parse(v['as-of']) : Date.now();
if(!Number.isFinite(now)||now>Date.now())throw Error('Invalid cutoff');
const temporary=v.rates ? parseRates(v.rates) : new Map();
const {records,errors,files}=await load(source,v['as-of'] ? undefined : range);
if(!files||!records.length)throw Error('No readable usage for '+source+'. Check the source and runtime.');
if(errors)console.error('Incomplete history. Unreadable records/files:',errors);
const missing = new Map();
function onRecord(record) {
  if (!record.priced && temporary.has(record.model)) {
    Object.assign(record,scoreRecordPricing(record.model,record.totals,temporary));
  }
  if (record.priced) return;
  // Allow only recognizable public model shapes or a generic service label into chat.
  const id = record.model;
  const safe = /^(?:gpt-\d+(?:\.\d+)?(?:-(?:sol|astra|terra|luna|mini|nano|pro|codex))*|claude-(?:opus|haiku|sonnet|fable)-[\d-]+|gemini-[\d.]+-(?:flash|pro|neon|hydrogen|argon|carbon|helium)(?:-lite|-preview)?|deepseek-(?:v[\d.]+-)?(?:flash|pro|chat|reasoner))$/.test(id);
  const label = safe || id==='codex-auto-review' ? id : 'unidentified';
  missing.set(label,(missing.get(label)||0)+record.processedTokens);
}
const data=aggregateReceipt(records,{range,now,onRecord});
if (v.audit) {
  console.log(JSON.stringify({source,range,cutoff:new Date(now).toISOString(),files,errors,
    totalTokens:data.totalTokens,unpricedTokens:[...missing.values()].reduce((a,b)=>a+b,0),
    missing:Object.fromEntries(missing),estimatedUSD:+data.costUsd.toFixed(2)}));
  process.exit();
}
if (missing.size) console.error('Unpriced tokens:',JSON.stringify(Object.fromEntries(missing)));
if(!data.totalTokens)throw Error('No usage in this range. Recorded previous years: '+data.years.join(', '));
const brand=source.replace('-',' ').toUpperCase()+(source==='claude'?' CODE':'');
const leader=data.models.filter(m=>m.name && !m.autoReview)
  .sort((a,b)=>(b.costUsd-a.costUsd)||(b.tokens-a.tokens))[0]?.name.split(' ')[0];
const fallback={codex:'GPT',claude:'Claude',deepseek:'DeepSeek',antigravity:'Gemini','gemini-cli':'Gemini'};
const character=cashier==='auto'?(['GPT','Claude','DeepSeek','Gemini','Grok','Qwen'].includes(leader)?leader:fallback[source]):cashier;
const settings={brand,theme,lang,tip,holiday,ownerName:v.name,compact:!v.full,noComment:!!v['no-comment'],covered:!!v.covered,comment,
  cashier:character,character:!!character&&character!=='off'};
const text=receiptText(data,settings).join('\n');
if(v.summary){console.log(text);process.exit();}
const folder=resolve(v.out||join(homedir(),'Downloads','TokenMart'));
mkdirSync(folder,{recursive:true});
const base=join(folder,[source,range,theme,lang,Date.now()].join('-'));
const read=(path,enc='utf8')=>readFileSync(new URL('../'+path,import.meta.url),enc);
const image=settings.character?'data:image/png;base64,'+read('assets/'+(character==='Gemini'?'gemini-chibi':character)+'.png','base64'):'';
const code=['copy','checkout','card'].map(name=>read('sidecars/receipt_panel/'+name+'.mjs')
 .replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n');
const json=obj=>JSON.stringify(obj).replaceAll('<','\\u003c');
const html=`<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'">
<title>Token Mart</title><style>body{background:#ddd;text-align:center}canvas{width:min(100%,440px)}a{display:block;padding:12px}</style>
<a download="${source}-${range}.png">${({'zh-Hant':'儲存圖片',ko:'PNG 저장',es:'Guardar PNG','pt-BR':'Salvar PNG',en:'Save PNG',zh:'保存图片',ja:'画像を保存'})[lang]}</a><canvas></canvas>
<script>'use strict';
${code}
const canvas=document.querySelector('canvas'),pic=new Image();
function render(){
 drawCard(canvas,${json(data)},${json(settings)},pic.src?pic:null);
 document.querySelector('a').href=canvas.toDataURL();
}
if('${image}'){pic.onload=render;pic.src='${image}';}else render();
</script>`;
const save=(ext,content)=>{writeFileSync(base+ext,content,{flag:'wx',mode:0o600});console.log(base+ext);};
save('.txt',text);save('.html',html);
if(v['html-only'])process.exit();
const browser=[v.chrome,'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
 '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge','/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser',
 ...[process.env.PROGRAMFILES,process.env.LOCALAPPDATA,process.env['PROGRAMFILES(X86)']].filter(Boolean).flatMap(p=>[join(p,'Google/Chrome/Application/chrome.exe'),join(p,'Microsoft/Edge/Application/msedge.exe')])
].find(p=>p&&existsSync(p));
if(!browser){console.error('Open the local HTML to save PNG.');process.exit();}
const profile=mkdtempSync(join(tmpdir(),'tokenmart-'));
const dom=execFileSync(browser,['--headless=new','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-extensions','--disable-sync','--proxy-server=127.0.0.1:9','--user-data-dir='+profile,'--dump-dom',pathToFileURL(base+'.html').href],{encoding:'utf8',maxBuffer:24e6,timeout:30000,stdio:['ignore','pipe','ignore']});
const png=dom.match(/href="data:image\/png;base64,([A-Za-z0-9+/=]+)"/);
if(!png)throw Error('PNG render failed. Open the saved HTML.');
save('.png',Buffer.from(png[1],'base64'));
