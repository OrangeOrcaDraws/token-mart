// SQLite/protobuf extraction, model mapping, snapshot rates and deduplication
// adapted from ahmetdotsh/agy-usage (MIT), copyright 2026 Ahmet Sahin.
// https://github.com/ahmetdotsh/agy-usage — see the repository LICENSE.
import { liteRate } from './rates.mjs';
import { DatabaseSync } from 'node:sqlite';
import { existsSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const MODEL_IDS = {
  246: 'gemini-2.5-pro',
  312: 'gemini-2.5-flash',
  313: 'gemini-2.5-flash-thinking',
  329: 'gemini-2.5-flash-thinking',
  330: 'gemini-2.5-flash-lite',
  281: 'claude-sonnet-4',
  282: 'claude-sonnet-4',
  290: 'claude-opus-4',
  291: 'claude-opus-4',
  333: 'claude-sonnet-4-5',
  334: 'claude-sonnet-4-5',
  340: 'claude-haiku-4-5',
  341: 'claude-haiku-4-5',
  342: 'gpt-oss-120b-medium',
  1016: 'gemini-3.1-pro',
  1036: 'gemini-3.1-pro',
  1037: 'gemini-3.1-pro',
  1018: 'gemini-3-flash-preview',
  1047: 'gemini-3-flash-preview',
  1084: 'gemini-3-flash-preview',
  1020: 'gemini-3.5-flash-medium',
  1021: 'gemini-3.1-flash-image',
  1026: 'claude-opus-4-6',
  1035: 'claude-sonnet-4-6',
  1050: 'gemini-3.1-flash-lite',
  1071: 'gemini-3.6-flash-high',
  1072: 'gemini-3.6-flash-medium',
  1073: 'gemini-3.6-flash-low',
  1132: 'gemini-3.5-flash-high',
  1133: 'gemini-3.5-flash-high',
  1187: 'gemini-3.5-flash-extra-low',
  1196: 'gemini-3.6-flash',
  1266: 'gemini-3.6-flash',
  1298: 'gemini-3.7-flash-high',
  1299: 'gemini-3.7-flash-medium',
  1300: 'gemini-3.7-flash-low',
  1301: 'gemini-3.7-flash-tiered',
  1318: 'gemini-3.8-flash-high',
  1319: 'gemini-3.8-flash-medium',
  1320: 'gemini-3.8-flash-low',
  1322: 'gemini-3.8-flash-tiered',
  1400: 'claude-opus-5-5-low',
  1401: 'claude-opus-5-5-medium',
  1402: 'claude-opus-5-5-high',
  1403: 'claude-sonnet-5-5-low',
  1404: 'claude-sonnet-5-5-medium',
  1405: 'claude-sonnet-5-5-high',
  1417: 'gemini-4-argon-high',
  1418: 'gemini-4-argon-medium',
  1419: 'gemini-4-argon-low',
  1427: 'gemini-4-carbon-high',
  1437: 'gemini-4-carbon-medium',
  1438: 'gemini-4-carbon-low',
  1525: 'gemini-4-hydrogen-high',
  1526: 'gemini-4-hydrogen-medium',
  1527: 'gemini-4-hydrogen-low',
  1528: 'gemini-4-hydrogen-xhigh',
  1667: 'gemini-pro-orchestrator',
  1669: 'gemini-flash-worker-agy',
  1681: 'gemini-pro-orchestrator-argon',
};

// Built-in standard (non-promotional) API-equivalent rates (USD per 1M tokens)
// OpenAI Standard API, USD per million tokens, checked 2026-12-19.
// https://developers.openai.com/api/docs/pricing?latest-pricing-expanded=true
// [uncached input, cached read, output, 30-minute write]
const openAI = {
  'gpt-6.3-astra': [8, .4, 40, 10],
  'gpt-6.2-astra': [8, .4, 40, 10],
  'gpt-6-astra': [10, 1, 50, 12.5],
  'gpt-6.2-sol': [2, .1, 10, 2.5],
  'gpt-6.1-sol': [2, .1, 10, 2.5],
  'gpt-6.1-terra': [1, .05, 5, 1.25],
  'gpt-6-luna': [.1, .01, .5, .125],
};
export const RATE_TABLE = {
  ...Object.fromEntries(Object.entries(openAI).map(([id,[inPerM,crPerM,outPerM,cwPerM]]) =>
    [id,{inPerM,crPerM,outPerM,cwPerM}])) ,
  'gemini-4-neon': { inPerM: 3, outPerM: 15, crPerM: 0.15, cwPerM: 3 },

  'gemini-4-carbon': { inPerM: 4, outPerM: 20, crPerM: 0.2, cwPerM: 4 },
  'gemini-pro-orchestrator': { inPerM: 4, outPerM: 20, crPerM: 0.2, cwPerM: 4 },
  'gemini-pro-orchestrator-argon': { inPerM: 4, outPerM: 20, crPerM: 0.2, cwPerM: 4 },
  'gemini-4-argon': { inPerM: 4, outPerM: 20, crPerM: 0.2, cwPerM: 4 },
  'gemini-4-hydrogen': { inPerM: 1.5, outPerM: 7.5, crPerM: 0.075, cwPerM: 1.5 },
  'gemini-3.8-flash': { inPerM: 0.75, outPerM: 3.75, crPerM: 0.075, cwPerM: 0.75 },
  'gemini-flash-worker-agy': { inPerM: 1.5, outPerM: 7.5, crPerM: 0.15, cwPerM: 1.5 },
  'gemini-3.7-flash': { inPerM: 0.75, outPerM: 3.75, crPerM: 0.075, cwPerM: 0.75 },
  'gemini-3.6-flash': { inPerM: 0.75, outPerM: 3.75, crPerM: 0.075, cwPerM: 0.75 },
  'gemini-3.5-flash': { inPerM: 1.5, outPerM: 9, crPerM: 0.15, cwPerM: 1.5 },
  'gemini-3.5-flash-lite': { inPerM: 0.3, outPerM: 2.5, crPerM: 0.03, cwPerM: 0.3 },
  'gemini-2.5-flash': { inPerM: 0.3, outPerM: 2.5, crPerM: 0.03, cwPerM: 0.3 },
  'gemini-3.1-flash-lite': { inPerM: 0.25, outPerM: 1.5, crPerM: 0.025, cwPerM: 0.25 },
  'gemini-2.5-flash-lite': { inPerM: 0.1, outPerM: 0.4, crPerM: 0.01, cwPerM: 0.1 },
  'gemini-3-flash-preview': { inPerM: 0.5, outPerM: 3, crPerM: 0.05, cwPerM: 0.5 },
  'gemini-3.1-flash-image': { inPerM: 0.5, outPerM: 3, crPerM: 0.05, cwPerM: 0.5 },
  'gemini-3.1-pro': { inPerM: 2, outPerM: 12, crPerM: 0.2, cwPerM: 2 },
  'gemini-2.5-pro': { inPerM: 1.25, outPerM: 10, crPerM: 0.125, cwPerM: 1.25 },
  'claude-opus-5-5': { inPerM: 4, outPerM: 20, crPerM: 0.2, cwPerM: 5 },
  'claude-opus-5': { inPerM: 5, outPerM: 25, crPerM: 0.5, cwPerM: 6.25 },
  'claude-opus-4-6': { inPerM: 5, outPerM: 25, crPerM: 0.5, cwPerM: 6.25 },
  'claude-opus-4-5': { inPerM: 5, outPerM: 25, crPerM: 0.5, cwPerM: 6.25 },
  'claude-opus-4': { inPerM: 15, outPerM: 75, crPerM: 1.5, cwPerM: 18.75 },
  'claude-sonnet-5-5': { inPerM: 2, outPerM: 10, crPerM: 0.1, cwPerM: 2.5 },
  'claude-sonnet-4-6': { inPerM: 3, outPerM: 15, crPerM: 0.3, cwPerM: 3.75 },
  'claude-sonnet-4-5': { inPerM: 3, outPerM: 15, crPerM: 0.3, cwPerM: 3.75 },
  'claude-sonnet-4': { inPerM: 3, outPerM: 15, crPerM: 0.3, cwPerM: 3.75 },
  'claude-haiku-5-5': { inPerM: 0.1, outPerM: 0.5, crPerM: 0.01, cwPerM: 0.125 },
  'claude-haiku-4-5': { inPerM: 1, outPerM: 5, crPerM: 0.1, cwPerM: 1.25 },
  'gpt-oss-120b': { inPerM: 0.15, outPerM: 0.6, crPerM: 0.15, cwPerM: 0.15 },
};

const EFFORT_RE = /-(?:extra-low|low|medium|high|xhigh|tiered|thinking|control|agent|safety-le|customtools)$/;
const VARIANT_RE = /-(?:agent(?:-[ab])?|[abfn])$/;

function decodeFields(bytes) {
  const result = new Map();
  if (!(bytes instanceof Uint8Array) || bytes.length === 0) return result;
  let offset = 0;

  const readVarint = () => {
    let value = 0n;
    for (let shift = 0n; shift < 70n; shift += 7n) {
      if (offset >= bytes.length) throw new Error('Truncated protobuf varint');
      const byte = bytes[offset++];
      value |= BigInt(byte & 127) << shift;
      if (byte < 128) {
        return value > BigInt(Number.MAX_SAFE_INTEGER) ? value : Number(value);
      }
    }
    throw new Error('Malformed protobuf varint');
  };

  while (offset < bytes.length) {
    const tag = readVarint();
    if (typeof tag !== 'number') break;
    const fieldNumber = Math.floor(tag / 8);
    const wire = tag % 8;
    if (fieldNumber === 0) break;

    if (wire === 0) {
      const v = readVarint();
      let arr = result.get(fieldNumber);
      if (!arr) {
        arr = [];
        result.set(fieldNumber, arr);
      }
      arr.push(v);
    } else if (wire === 1 || wire === 5 || wire === 2) {
      const length = wire === 2 ? readVarint() : wire === 1 ? 8 : 4;
      if (typeof length !== 'number' || length < 0 || length > bytes.length - offset) break;
      const slice = bytes.subarray(offset, offset + length);
      offset += length;
      if (wire === 2) {
        let arr = result.get(fieldNumber);
        if (!arr) {
          arr = [];
          result.set(fieldNumber, arr);
        }
        arr.push(slice);
      }
    } else {
      break;
    }
  }
  return result;
}

const textDecoder = new TextDecoder('utf-8', { fatal: true });

function numAt(map, key) {
  const v = map.get(key)?.[0];
  return typeof v === 'number' && Number.isFinite(v) ? v : 0;
}

function bytesAt(map, key) {
  const v = map.get(key)?.[0];
  return v instanceof Uint8Array ? v : undefined;
}

function nested(map, key) {
  const b = bytesAt(map, key);
  if (!b) return new Map();
  try {
    return decodeFields(b);
  } catch {
    return new Map();
  }
}

function textAt(map, key) {
  const b = bytesAt(map, key);
  if (!b) return '';
  try {
    return textDecoder.decode(b).trim();
  } catch {
    return '';
  }
}

function timestampMsAt(map) {
  const seconds = numAt(map, 1);
  if (seconds <= 0) return null;
  const nanos = numAt(map, 2);
  return seconds * 1000 + Math.floor(nanos / 1e6);
}

function toBytes(raw) {
  if (!raw) return null;
  if (raw instanceof Uint8Array) return raw;
  return null;
}

// ---------------------------------------------------------------------------
// Model Normalization, Classification & Rate Resolution
// ---------------------------------------------------------------------------

export function normalizeModelSlug(rawName) {
  if (!rawName || typeof rawName !== 'string') return '';
  let s = rawName
    .trim()
    .toLowerCase()
    .replace(/\s*\(([^)]*)\)\s*$/, '-$1')
    .replace(/\s+/g, '-');
  if (s.startsWith('claude-')) {
    s = s
      .replace(/^claude-(\d+(?:\.\d+)?)-(sonnet|opus|haiku)/, 'claude-$2-$1')
      .replaceAll('.', '-');
  }
  return s;
}

function isConcreteModel(model) {
  return (
    (model === 'gemini-pro-orchestrator' ||
      model === 'gemini-pro-orchestrator-argon' ||
      model === 'gemini-flash-worker-agy' ||
      /^(?:gemini-\d|claude-(?:sonnet|opus|haiku)-\d|gpt-)/.test(model)) &&
    !/^gemini-3-flash-(?:agent(?:-[ab])?|[ab])$/.test(model) &&
    !/^gemini-4-argon-[bf]$/.test(model) &&
    !/^gemini-3\.8-flash-n$/.test(model)
  );
}

function pickBestModelName(rawNames) {
  const normalized = rawNames.map(normalizeModelSlug).filter(Boolean);
  return (
    normalized.find(isConcreteModel) ??
    normalized.find((n) => n && !/^model[_-]/.test(n)) ??
    ''
  );
}

export function scoreRecordPricing(model, totals, temporary) {
  const tokens = totals.uncachedInputTokens + totals.cachedInputTokens + totals.cacheCreationTokens;
  const resolve = id => {
    if (Object.hasOwn(openAI,id)) {
      const r=RATE_TABLE[id];
      return tokens > 272000 ? {inPerM:r.inPerM*2, crPerM:r.crPerM*2, cwPerM:r.cwPerM*2, outPerM:r.outPerM*1.5} : r;
    }
    const lite=liteRate(id,tokens);
    const fallback = Object.hasOwn(RATE_TABLE,id) ? RATE_TABLE[id] : null;
    if (!lite) return fallback;
    if (fallback && lite.cwPerM == null) lite.cwPerM = fallback.cwPerM;
    return lite;
  };
  let slug=model;
  let rate=resolve(slug);
  while (!rate && /^(?:gemini-|claude-|gpt-)/.test(slug)) {
    const stripped=slug.replace(EFFORT_RE,'').replace(VARIANT_RE,'');
    if (stripped===slug) break;
    slug=stripped;
    rate=resolve(slug);
  }
  if (!rate && slug==='gemini-3-flash') rate=resolve('gemini-3-flash-preview');
  const usable = r => r && (!totals.cachedInputTokens || r.crPerM!=null) &&
    (!totals.cacheCreationTokens || r.cwPerM!=null);
  if (!usable(rate)) rate=temporary?.get(model);
  if (!usable(rate)) return {costUsd:0,cacheSavingsUsd:0,priced:false};
  const input = (totals.uncachedInputTokens / 1e6) * rate.inPerM;
  const cacheRead = (totals.cachedInputTokens / 1e6) * (rate.crPerM ?? 0);
  const cacheWrite = (totals.cacheCreationTokens / 1e6) * (rate.cwPerM ?? rate.inPerM);
  const output = (totals.outputTokens / 1e6) * rate.outPerM;
  const costUsd = input + cacheRead + cacheWrite + output;
  const cacheSavingsUsd = (totals.cachedInputTokens / 1e6) * Math.max(0, rate.inPerM - (rate.crPerM ?? 0));
  return {
    costUsd,
    cacheSavingsUsd,
    priced: true,
  };
}

// ---------------------------------------------------------------------------
// SQLite Protobuf Extraction & Fingerprint Cache
// ---------------------------------------------------------------------------

function extractMetadataEntry(bytes, isStep) {
  const root = decodeFields(bytes);
  if (!isStep && bytesAt(root, 1) === undefined) return null;
  const data = isStep ? root : nested(root, 1);
  const modelMsg = isStep ? nested(data, 24) : data;
  const primaryUsageBytes = bytesAt(data, isStep ? 9 : 4);
  let primaryUsage = null;
  if (primaryUsageBytes) {
    try {
      primaryUsage = decodeFields(primaryUsageBytes);
    } catch {
      primaryUsage = null;
    }
  }
  const usages = primaryUsage ? [primaryUsage] : [];

  for (const retryBytes of data.get(isStep ? 28 : 17) ?? []) {
    if (!(retryBytes instanceof Uint8Array)) continue;
    try {
      const retryUsageBytes = bytesAt(decodeFields(retryBytes), 2);
      if (retryUsageBytes) usages.push(decodeFields(retryUsageBytes));
    } catch {
      // skip malformed retry block
    }
  }

  const rawNames = [
    textAt(modelMsg, isStep ? 12 : 19),
    textAt(modelMsg, isStep ? 8 : 21),
  ];
  const model = pickBestModelName(rawNames);
  const modelId = numAt(modelMsg, isStep ? 1 : 3) || (primaryUsage ? numAt(primaryUsage, 1) : 0);
  const timestampMs = isStep
    ? timestampMsAt(nested(data, 8)) ?? timestampMsAt(nested(data, 1))
    : timestampMsAt(nested(nested(data, 9), 4));

  return { model, modelId, timestampMs, usages };
}

function readConversationDb(dbPath, sessionId, fallbackTimestampMs) {
  const db = new DatabaseSync(dbPath, { readOnly: true });
  try {
    const tableRows = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all();
    const tables = new Set(tableRows.map((r) => r.name));
    if (!tables.has('gen_metadata') && !tables.has('steps')) {
      return { candidates: [], models: new Map() };
    }

    const generations = [];
    if (tables.has('gen_metadata')) {
      const rowIds = db.prepare('SELECT rowid AS rowid FROM gen_metadata ORDER BY rowid').all();
      const getGen = db.prepare('SELECT idx, data FROM gen_metadata WHERE rowid = ?');
      for (const { rowid } of rowIds) {
        const row = getGen.get(rowid);
        const bytes = toBytes(row?.data);
        if (!bytes) continue;
        try {
          const entry = extractMetadataEntry(bytes, false);
          if (entry) generations.push({ idx: Number(row.idx), entry });
        } catch {
          // ignore unreadable blob
        }
      }
    }

    let trajectoryTimestampMs = null;
    if (tables.has('trajectory_metadata_blob')) {
      const tRows = db.prepare('SELECT data FROM trajectory_metadata_blob').all();
      for (const row of tRows) {
        const bytes = toBytes(row?.data);
        if (!bytes) continue;
        try {
          const root = decodeFields(bytes);
          trajectoryTimestampMs = timestampMsAt(nested(root, 2));
          if (trajectoryTimestampMs !== null) break;
        } catch {
          // ignore
        }
      }
    }

    const steps = [];
    if (tables.has('steps')) {
      const sRows = db.prepare('SELECT idx, metadata FROM steps WHERE metadata IS NOT NULL ORDER BY idx').all();
      for (const row of sRows) {
        const bytes = toBytes(row?.metadata);
        if (!bytes) continue;
        try {
          const entry = extractMetadataEntry(bytes, true);
          if (entry) steps.push({ idx: Number(row.idx), entry });
        } catch {
          // ignore
        }
      }
    }

    const models = new Map();
    for (const { entry } of [...generations, ...steps]) {
      if (entry.modelId > 0 && isConcreteModel(entry.model)) {
        const prev = models.get(entry.modelId);
        if (prev === undefined) {
          models.set(entry.modelId, entry.model);
        } else if (prev !== null && prev !== entry.model) {
          models.set(entry.modelId, null);
        }
      }
    }

    const genByIdx = new Map(generations.map((g) => [g.idx, g.entry]));
    const candidates = [];

    for (const [source, list] of [['step', steps], ['generation', generations]]) {
      for (let i = 0; i < list.length; i++) {
        const { idx, entry } = list[i];
        for (let u = 0; u < entry.usages.length; u++) {
          const usage = entry.usages[u];
          const modelId = numAt(usage, 1) || entry.modelId;
          const genEntry = source === 'step' ? genByIdx.get(idx) : undefined;
          const matchesId = (meta) => modelId === 0 || meta.modelId === modelId;
          const model =
            matchesId(entry) && entry.model
              ? entry.model
              : genEntry && matchesId(genEntry)
                ? genEntry.model
                : '';

          const outputTokens = Math.max(numAt(usage, 3), numAt(usage, 9) + numAt(usage, 10));
          const totals = {
            uncachedInputTokens: numAt(usage, 2),
            cachedInputTokens: numAt(usage, 5),
            cacheCreationTokens: numAt(usage, 4),
            outputTokens,
            reasoningTokens: Math.min(outputTokens, numAt(usage, 9)),
          };
          if (
            totals.uncachedInputTokens +
              totals.cachedInputTokens +
              totals.cacheCreationTokens +
              totals.outputTokens ===
            0
          ) {
            continue;
          }

          const keys = [11, 12, 7].flatMap((k) => {
            const id = textAt(usage, k);
            return id ? [`${k}:${id}`] : [];
          });

          candidates.push({
            sessionId,
            model,
            modelId,
            modelQuality: isConcreteModel(model) ? 4 : model ? 1 : 0,
            timestampMs: entry.timestampMs ?? trajectoryTimestampMs ?? fallbackTimestampMs,
            timestampQuality: entry.timestampMs !== null ? 2 : trajectoryTimestampMs !== null ? 1 : 0,
            totals,
            keys,
          });
        }
      }
    }

    return { candidates, models };
  } finally {
    db.close();
  }
}

function fileFingerprint(filePath) {
  try {
    const st = statSync(filePath);
    if (!st.isFile()) return null;
    const walPath = `${filePath}-wal`;
    let walPart = '-';
    if (existsSync(walPath)) {
      try {
        const wst = statSync(walPath);
        walPart = `${wst.size}:${wst.mtimeMs}:${wst.ctimeMs}`;
      } catch {
        walPart = '?';
      }
    }
    return {
      stat: st,
      fingerprint: `${st.size}:${st.mtimeMs}:${st.ctimeMs}/${walPart}`,
    };
  } catch {
    return null;
  }
}

function deduplicate(pending, learnedModels) {
  // Resolve models and join matching request IDs across snapshots and tables.
  const groups = [];
  const identities = new Map();

  const find = (index) => {
    let root = index;
    while (groups[root].parent !== root) root = groups[root].parent;
    while (index !== root) {
      const next = groups[index].parent;
      groups[index].parent = root;
      index = next;
    }
    return root;
  };

  const merge = (left, right) => {
    let a = find(left);
    let b = find(right);
    if (a === b) return a;
    if (groups[a].size < groups[b].size) [a, b] = [b, a];
    const target = groups[a];
    const source = groups[b];
    const first = target.owner < source.owner ? target : source;
    const bestModel =
      source.modelQuality === target.modelQuality
        ? first
        : source.modelQuality > target.modelQuality
          ? source
          : target;
    const bestTime =
      source.timestampQuality > target.timestampQuality ||
      (source.timestampQuality === target.timestampQuality &&
        source.timestampMs < target.timestampMs)
        ? source
        : target;

    const x = target.totals;
    const y = source.totals;
    target.sessionId = first.sessionId;
    target.model = bestModel.model;
    target.modelQuality = bestModel.modelQuality;
    target.timestampMs = bestTime.timestampMs;
    target.timestampQuality = bestTime.timestampQuality;
    target.owner = first.owner;
    target.totals = {
      uncachedInputTokens: Math.max(x.uncachedInputTokens, y.uncachedInputTokens),
      cachedInputTokens: Math.max(x.cachedInputTokens, y.cachedInputTokens),
      cacheCreationTokens: Math.max(x.cacheCreationTokens, y.cacheCreationTokens),
      outputTokens: Math.max(x.outputTokens, y.outputTokens),
      reasoningTokens: Math.max(x.reasoningTokens, y.reasoningTokens),
    };
    target.size += source.size;
    source.parent = a;
    return a;
  };

  for (const list of pending) {
    for (const c of list) {
      const learned = learnedModels.get(c.modelId);
      const fallback = MODEL_IDS[c.modelId];
      const model =
        (c.modelQuality === 4 ? c.model : '') ||
        (learned || undefined) ||
        fallback ||
        c.model ||
        (c.modelId > 0 ? `antigravity-model-${c.modelId}` : 'antigravity-unknown');
      const modelQuality =
        c.modelQuality === 4 ? 4 : learned ? 3 : fallback ? 2 : c.modelQuality;

      const idx = groups.length;
      groups.push({
        parent: idx,
        size: 1,
        owner: idx,
        sessionId: c.sessionId,
        model,
        modelQuality,
        timestampMs: c.timestampMs,
        timestampQuality: c.timestampQuality,
        totals: { ...c.totals },
      });

      for (const k of c.keys) {
        const existing = identities.get(k);
        if (existing !== undefined) merge(idx, existing);
        else identities.set(k, idx);
      }
    }
  }

  const records = [];
  for (let i = 0; i < groups.length; i++) {
    if (groups[i].parent !== i) continue;
    const g = groups[i];
    const pricing = scoreRecordPricing(g.model, g.totals);
    const processedTokens =
      g.totals.uncachedInputTokens +
      g.totals.cachedInputTokens +
      g.totals.cacheCreationTokens +
      g.totals.outputTokens;
    records.push({
      sessionId: g.sessionId,
      model: g.model,
      timestampMs: g.timestampMs,
      totals: g.totals,
      processedTokens,
      costUsd: pricing.costUsd,
      cacheSavingsUsd: pricing.cacheSavingsUsd,
      priced: pricing.priced,
    });
  }

  return records;
}

const cache = new Map();
const surfaces = ['antigravity', 'antigravity-cli', 'antigravity-ide', 'antigravity-backup'];

export function readUsage({ showProjects = false, geminiDir = join(homedir(), '.gemini') } = {}) {
  const visited = new Set();
  const pending = [];
  const learned = new Map();
  const sessions = new Map();
  let errors = 0;
  for (const surface of surfaces) {
    const root = join(geminiDir, surface);
    const conversations = join(root, 'conversations');
    const summaries = join(root, 'conversation_summaries.db');
    if (existsSync(summaries)) {
      let db;
      try {
        db = new DatabaseSync(summaries, { readOnly: true });
        const columns = showProjects ? ', workspace_uris' : '';
        for (const row of db.prepare(
          `SELECT conversation_id, parent_conversation_id, last_modified_time${columns} FROM conversation_summaries`
        ).iterate()) {
          const time = Date.parse(row.last_modified_time) || 0;
          if ((sessions.get(row.conversation_id)?.time ?? -1) > time) continue;
          sessions.set(row.conversation_id, {
            parent: row.parent_conversation_id,
            time,
            projects: showProjects ? projectNames(row.workspace_uris) : [],
          });
        }
      } catch {
        errors++;
      } finally {
        db?.close();
      }
    }

    if (!existsSync(conversations)) continue;
    let files;
    try {
      files = readdirSync(conversations).filter((file) => file.endsWith('.db')).sort();
    } catch {
      errors++;
      continue;
    }
    for (const file of files) {
      try {
        const path = realpathSync(join(conversations, file));
        if (visited.has(path)) continue;
        visited.add(path);
        const fp = fileFingerprint(path);
        if (!fp) continue;
        let entry = cache.get(path);
        if (entry?.fingerprint !== fp.fingerprint) {
          entry = { fingerprint: fp.fingerprint, data: readConversationDb(path, basename(file, '.db'), fp.stat.mtimeMs) };
          cache.set(path, entry);
        }
        for (const [id, model] of entry.data.models) {
          if (!learned.has(id)) learned.set(id, model);
          else if (learned.get(id) !== model) learned.set(id, null);
        }
        pending.push(entry.data.candidates);
      } catch {
        errors++;
      }
    }
  }
  for (const path of cache.keys()) if (!visited.has(path)) cache.delete(path);

  const records = deduplicate(pending, learned);
  for (const record of records) {
    let id = record.sessionId;
    const parents = new Set([id]);
    while (sessions.get(id)?.parent && !parents.has(sessions.get(id).parent)) {
      id = sessions.get(id).parent;
      parents.add(id);
    }
    record.rootSessionId = id;
    if (showProjects) record.projects = [...parents].flatMap((key) => sessions.get(key)?.projects ?? []);
  }
  return { records, errors, files: visited.size };
}

function projectNames(raw) {
  try {
    const uris = JSON.parse(raw);
    if (!Array.isArray(uris)) return [];
    return uris.flatMap((uri) => {
      try {
        return [basename(fileURLToPath(uri))];
      } catch {
        return [];
      }
    }).filter(Boolean);
  } catch {
    return [];
  }
}
