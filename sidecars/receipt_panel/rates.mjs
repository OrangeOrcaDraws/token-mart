import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';

const file = new URL('./litellm.json.gz', import.meta.url);
const {rates} = JSON.parse(gunzipSync(readFileSync(file)));
// Only expose exact public catalog IDs, never local deployment names.
export function publicModelName(id) {
  return Object.hasOwn(rates,id) && /^[a-zA-Z0-9._:/-]{1,100}$/.test(id) ? id : null;
}
const providers = {openai:'gpt-', anthropic:'claude-', gemini:'gemini-', deepseek:'deepseek-'};

// Never strip arbitrary provider prefixes or guess at version numbers.
export function liteRate(id, tokens) {
  let key = id;
  if (!Object.hasOwn(rates,key)) {
    for (const [provider,prefix] of Object.entries(providers)) {
      if (id.startsWith(prefix)) key = provider+'/'+id;
      if (id.startsWith(provider+'/'+prefix)) key = id.slice(provider.length+1);
    }
  }
  if (!Object.hasOwn(rates,key)) return null;
  const [,inPerM,outPerM,crPerM,cwPerM] = rates[key].findLast(([limit]) => !limit || tokens > limit);
  return {inPerM,outPerM,crPerM,cwPerM};
}

// CLI only. Rates are supplied for one render, never saved or dynamically executed.
export function parseRates(raw) {
  const input=JSON.parse(raw);
  if (!input || typeof input!=='object'||Array.isArray(input)) throw Error('Expected an object of model prices');
  const result=new Map();
  for(const [id,row] of Object.entries(input)) {
    if(!/^[a-z0-9][a-z0-9._/-]{1,140}$/i.test(id)||id==='codex-auto-review'||id.startsWith('antigravity-model-')||
       !Array.isArray(row)||row.length!==4||!row.every((n,i)=> (i>=2&&n===null)||(Number.isFinite(n)&&n>=0&&n<=1e6)))
      throw Error('Invalid temporary rate. Expected [input,output,cacheRead,cacheWrite] in USD per million.');
    const [inPerM,outPerM,crPerM,cwPerM]=row;
    result.set(id,{inPerM,outPerM,crPerM,cwPerM});
  }
  return result;
}
