import {publicModelName} from './rates.mjs';
export const ranges = new Map([['today', 1], ['7d', 7], ['30d', 30], ['session', null]]);

export function validRange(range, now) {
  return ranges.has(range) || range === 'ytd' ||
    (/^[1-9]\d{3}$/.test(range) && Number(range) < new Date(now).getFullYear());
}

function dayKey(date) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}

function peak(map) {
  return [...map].sort(([a,x],[b,y]) => y-x || a.localeCompare(b))[0] ?? null;
}

function awardFor(total, hit, sessions, latest) {
  const hour = latest === null ? -1 : new Date(latest).getHours();
  let key = 'first';
  if (!total) key = 'empty';
  else if (hour >= 0 && hour < 5) key = 'night';
  else if (hit >= 0.8) key = 'cache';
  else if (total >= 1_000_000) key = 'chef';
  else if (sessions === 1 && total >= 25_000) key = 'deep';
  return key;
}

// Only publish recognized model shapes. Unrecognized transcript strings stay local.
function modelLabel(model) {
  if (model === 'codex-auto-review') return 'Codex Auto-review';
  if (/^gemini-\d(?:\.\d+)?-(?:neon|carbon|argon|hydrogen|pro|flash)(?:-(?:image|preview|lite|thinking|high|medium|low|extra|xhigh|tiered))*$/.test(model)) {
    return model.replaceAll('-', ' ').replace(/\b\p{L}/gu, (letter) => letter.toUpperCase());
  }
  if (/^gpt-\d+(?:\.\d+)?(?:-(?:sol|astra|terra|luna|mini|nano|codex|pro|high))*$/.test(model))
    return model.replace('gpt-', 'GPT ').replaceAll('-', ' ').replace(/ (sol|astra|terra|luna)$/, x => ' '+x[1].toUpperCase()+x.slice(2));
  if (/^deepseek-(?:flash|pro|chat|reasoner|v[0-9.]+)(?:-(?:flash|pro))?$/.test(model))
    return model.replace('deepseek-', 'DeepSeek ').replaceAll('-', ' ');
  const claude = /^claude-(opus|sonnet|haiku|fable)-(\d+)(?:-(\d+))?(?:-(low|medium|high|xhigh))?$/.exec(model);
  if (claude) {
    const [, family, major, minor, effort] = claude;
    return `Claude ${family[0].toUpperCase()}${family.slice(1)} ${major}${minor ? '.' + minor : ''}${effort ? ' ' + effort : ''}`;
  }
  if (model === 'gemini-pro-orchestrator') return 'Gemini Pro Orchestrator';
  if (model === 'gemini-pro-orchestrator-argon') return 'Gemini Argon Orchestrator';
  if (model === 'gemini-flash-worker-agy') return 'Gemini Flash Worker';
  if (/^gpt-oss-120b(?:-(low|medium|high))?$/.test(model)) return 'GPT-OSS 120B';
  return publicModelName(model);
}

export function aggregateReceipt(records, { range = 'today', now = Date.now(), showProjects = false, onRecord } = {}) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (ranges.get(range) ?? 1) + 1);
  if (!validRange(range, now)) throw new RangeError('Unknown range');
  const annual = !ranges.has(range);
  const current = start.getFullYear();
  const year = range === 'ytd' ? current : Number(range);
  if (annual) start.setFullYear(year, 0, 1);
  const end = annual && year < current ? +new Date(year+1, 0, 1)-1 : now;
  const years = new Set();
  const days = new Map(), months = new Map();
  let earliest = null, nightTokens = 0, pricedCount = 0;
  const sessionKey = (record) => record.rootSessionId || record.sessionId;
  let recent = null;
  if (range === 'session') {
    for (const record of records) {
      if (record.timestampMs > 0 && record.timestampMs <= now && (!recent || record.timestampMs > recent.timestampMs)) recent = record;
    }
  }

  let totalTokens = 0;
  let costUsd = 0;
  let savingsUsd = 0;
  let input = 0;
  let cached = 0;
  let unpriced = 0;
  let latest = null;
  const models = new Map();
  const sessions = new Set();
  const projects = new Set();
  for (const record of records) {
    if (!(record.timestampMs > 0 && record.timestampMs <= now)) continue;
    const date = new Date(record.timestampMs);
    if (date.getFullYear() < current) years.add(date.getFullYear());
    if (record.timestampMs > end) continue;
    if (range === 'session' ? (!recent || sessionKey(record) !== sessionKey(recent)) : record.timestampMs < +start) continue;
    onRecord?.(record);
    earliest = Math.min(earliest ?? Infinity, record.timestampMs);
    if (annual) {
      const day = dayKey(date), month = day.slice(0,7);
      days.set(day, (days.get(day) ?? 0) + record.processedTokens);
      months.set(month, (months.get(month) ?? 0) + record.processedTokens);
      if (date.getHours() < 5) nightTokens += record.processedTokens;
    }
    sessions.add(sessionKey(record));
    latest = Math.max(latest ?? 0, record.timestampMs);
    const { uncachedInputTokens, cachedInputTokens, cacheCreationTokens } = record.totals;
    input += uncachedInputTokens + cachedInputTokens + cacheCreationTokens;
    cached += cachedInputTokens;
    totalTokens += record.processedTokens;
    if (record.priced) pricedCount++;
    costUsd += record.costUsd;
    savingsUsd += record.cacheSavingsUsd;
    if (!record.priced) unpriced++;
    // Keep distinct versions and private IDs separate internally. Never export the raw key.
    const model = models.get(record.model) ?? {
      name: modelLabel(record.model), tokens: 0, costUsd: 0, unpriced: 0,
      ...(record.model === 'codex-auto-review' && {autoReview:true}),
    };
    model.tokens += record.processedTokens;
    model.costUsd += record.costUsd;
    if (!record.priced) model.unpriced++;
    models.set(record.model, model);
    if (showProjects) {
      for (const name of record.projects ?? []) {
        if (typeof name === 'string' && /^[^/\\:\x00-\x1f\x7f-\x9f]{1,100}$/u.test(name) && name !== '.' && name !== '..') projects.add(name);
      }
    }
  }

  // Rank by the unrounded per-version estimate for the entire selected period.
  // Keep unpriced rows after priced ones, including genuine zero-price rows.
  const unpricedOnly = m => m.unpriced > 0 && m.costUsd === 0;
  const ranked = [...models.values()].sort((a,b) =>
    Number(!!a.autoReview) - Number(!!b.autoReview) ||
    Number(unpricedOnly(a)) - Number(unpricedOnly(b)) ||
    b.costUsd - a.costUsd || (a.name ?? '').localeCompare(b.name ?? ''));
  const mostUsed = ranked.reduce((best,m) =>
    m.name && !m.autoReview && (!best || m.tokens > best.tokens) ? m : best, null);
  const cacheHit = input ? cached / input : 0;
  return {
    years: [...years].sort((a,b) => b-a), pricedCount,
    from: range === 'session' ? earliest : +start, end, earliest,
    annual: annual ? { year, activeDays: days.size, nightTokens,
      peakDay: peak(days), peakMonth: peak(months),
      topModel: mostUsed?.name ?? null } : null,
    range, totalTokens, cachedTokens: cached, costUsd, savingsUsd, cacheHit, activeSessions: sessions.size,
    latest, unpriced, awardKey: awardFor(totalTokens, cacheHit, sessions.size, latest),
    models: ranked,
    ...(showProjects && { projects: [...projects].sort() }),
  };
}
