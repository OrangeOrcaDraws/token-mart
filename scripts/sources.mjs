import { homedir } from 'node:os';
import { join } from 'node:path';
import { statSync, createReadStream, existsSync, readdirSync, readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import * as zlib from 'node:zlib';
import { readUsage, scoreRecordPricing } from '../sidecars/receipt_panel/usage_reader.mjs';

export const sources = ['antigravity','codex','claude','deepseek','gemini-cli','pi'];
function roots(source) {
  const h=homedir(), env=process.env;
  const codex=env.CODEX_HOME || join(h,'.codex');
  return {
    codex:[join(codex,'sessions'),join(codex,'archived_sessions')],
    claude:[join(env.CLAUDE_CONFIG_DIR||join(h,'.claude'),'projects'),join(h,'.config/claude/projects')],
    deepseek:[join(env.DSH_HOME||join(h,'.dsh'),'sessions')],
    'gemini-cli':[join(env.GEMINI_CLI_HOME||join(h,'.gemini'),'tmp')],
    pi:[env.PI_AGENT_DIR||join(h,'.pi/agent/sessions')],
  }[source];
}
function* files(root,source) {
  if (!existsSync(root)) return;
  for (const f of readdirSync(root,{withFileTypes:true})) {
    const path=join(root,f.name);
    if(f.isDirectory()) yield* files(path,source);
    if(!f.isFile()) continue;
    if(source==='gemini-cli' ? /[\\/]chats[\\/]session-.*\.json$/.test(path)
      : /\.jsonl(?:\.zstd?)?$/.test(path) && (source!=='codex'||f.name.startsWith('rollout-'))) yield path;
  }
}

export function collector(source) {
  const seen=new Map();
  let invalid=0;
  function add(row,s) {
    let key,model,at=row.timestamp,counts;
    const p=row.payload, m=row.message;
    if(source==='codex') {
      if(row.type==='session_meta') {s.id=p.id||s.id;s.root=p.source?.subagent?.thread_spawn?.parent_thread_id;return;}
      if(row.type==='turn_context'){s.model=p.model;return;}
      if(row.type!=='event_msg'||p?.type!=='token_count'||!p.info?.last_token_usage)return;
      const u=p.info.last_token_usage, sum=p.info.total_token_usage;
      key=sum?.total_tokens!=null ? s.id+'-'+sum.total_tokens : s.id+'-'+at;
      model=p.info.model || s.model;
      const cached=u.cached_input_tokens||0;
      counts=[u.input_tokens-cached,cached,0,u.output_tokens];
    } else if(source==='claude') {
      if(row.type!=='assistant'||!m?.usage||m.model==='<synthetic>')return;
      const u=m.usage;
      key=m.id || row.uuid;model=m.model;
      counts=[u.input_tokens,u.cache_read_input_tokens||0,u.cache_creation_input_tokens||0,u.output_tokens];
    } else if(source==='deepseek') {
      if(row.type!=='assistant/message'||!row.data?.usage)return;
      const d=row.data,u=d.usage;
      key=d.message?.id||s.id+'-'+row.seq;at=row.time;model=d.message?.source?.model;
      counts=[u.inputTokens,u.cacheReadTokens||0,u.cacheWriteTokens||0,u.outputTokens];
    } else if(source==='pi') {
      if(m?.role!=='assistant'||!m.usage)return;
      const u=m.usage;
      key=s.id+'-'+(row.id||at);model=m.model;
      counts=[u.input,u.cacheRead||0,u.cacheWrite||0,u.output];
    } else if(source==='gemini-cli') {
      if(row.type!=='gemini'||!row.tokens)return;
      const u=row.tokens;
      key=row.id;model=row.model;
      counts=[u.input-(u.cached||0),u.cached||0,0,u.output+(u.thoughts||0)];
    }
    if(!counts)return;
    const timestampMs=typeof at==='number'?at:Date.parse(at);
    if(!counts.every(n=>Number.isSafeInteger(n)&&n>=0)||!(timestampMs>0)){invalid++;return;}
    const [uncachedInputTokens,cachedInputTokens,cacheCreationTokens,outputTokens]=counts;
    const totals={uncachedInputTokens,cachedInputTokens,cacheCreationTokens,outputTokens};
    const processedTokens=counts.reduce((a,b)=>a+b,0);
    key ||= s.id+'-'+at;
    if(!processedTokens || (seen.get(key)?.processedTokens??-1)>=processedTokens)return;
    model=typeof model==='string'?model:'unknown';
    seen.set(key,{sessionId:s.id,rootSessionId:s.root,timestampMs,model,totals,processedTokens,...scoreRecordPricing(model,totals)});
  }
  return {add, result:()=>({records:[...seen.values()],invalid})};
}

export async function load(source,range) {
  if(source==='antigravity')return readUsage({});
  if(!sources.includes(source))throw Error('Unsupported source');
  const c=collector(source);
  const since = new Date();
  since.setHours(0,0,0,0);
  if (range==='ytd') since.setMonth(0,1);
  else if (/^\d{4}$/.test(range)) since.setFullYear(+range,0,1);
  else if (['today','7d','30d'].includes(range)) since.setDate(since.getDate()-({today:0,'7d':6,'30d':29})[range]);
  else since.setTime(0);
  let count=0, errors=0;
  for(const root of new Set(roots(source))) for(const path of files(root,source)) {
    const s={id:path};
    count++;
    try {
      // Codex writes append-only local rollouts. Keep resumed sessions even if created earlier.
      if(source==='codex' && statSync(path).mtimeMs < since.getTime())continue;
      if(source==='gemini-cli'){
        for(const row of JSON.parse(readFileSync(path,'utf8')).messages||[]) c.add(row,s);
        continue;
      }
      const input=createReadStream(path);
      const stream=/\.zstd?$/.test(path)?input.pipe(zlib.createZstdDecompress()):input;
      for await (const line of createInterface({input:stream,crlfDelay:Infinity})) {
        if(source==='codex'&&!/^\{.{0,180}"type"\s*:\s*"(turn_context|session_meta|event_msg)"/.test(line)) continue;
        if(source==='codex' && !line.includes('"token_count"') && !line.includes('"session_meta"') && !line.includes('"turn_context"'))continue;
        try{c.add(JSON.parse(line),s);}catch{errors++;}
      }
    } catch {errors++;}
  }
  const {records,invalid}=c.result();
  return {records,errors:errors+invalid,files:count};
}
