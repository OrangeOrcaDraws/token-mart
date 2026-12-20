import { labels, checkout } from './checkout.mjs';
import { awards, common, themes } from './copy.mjs';

const width = 440;
const handwriting = {
  ko: '"Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif',
  'zh-Hant': '"Kaiti TC", "PingFang TC", "Microsoft JhengHei", sans-serif',
  es: '"Bradley Hand", "Marker Felt", cursive',
  'pt-BR': '"Bradley Hand", "Marker Felt", cursive',
  en: '"Bradley Hand", "Marker Felt", "Chalkboard SE", cursive',
  zh: '"HanziPen SC", "Kaiti SC", STKaiti, "PingFang SC", cursive',
  ja: 'Klee, "Hiragino Maru Gothic ProN", YuGothic, cursive',
};

const palettes = {
  konbini: { paper: '#fbf2df', ink: '#30241e', dim: '#70594c', accent: '#a1352c', rule: '#b49a81', soft: '#f1e2c8' },
  journal: { paper: '#fdf9f0', ink: '#403044', dim: '#69576c', accent: '#884962', rule: '#c8a8b3', soft: '#f4e5e9' },
  midnight: { paper: '#151b2a', ink: '#f0effa', dim: '#bdb5d4', accent: '#9af0cb', rule: '#595773', soft: '#252c42' },
};

export function ownerName(value = '') {
  return [...value].slice(0, 24).join('');
}

export function receiptView(data, { theme, lang, ownerName: name, covered, tip, brand = "ANTIGRAVITY", cashier, comment, noComment, compact }) {
  const ui = { ...common[lang] };
  if (cashier) ui.character = cashier;
  const l = labels[lang];
  const a = data.annual;
  const fun = checkout(data, lang, tip);
  const t = { ...themes[theme][lang] };
  const partial = data.unpriced && data.pricedCount;
  if (partial) {
    t.value = l.partial;
    t.coupon = l.savings;
  }
  if (theme === 'konbini') t.subtitle = brand;
  else t.subtitle = brand + '  /  ' + t.subtitle;
  const iso = ms => {
    const d = new Date(ms);
    return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
  };
  const span = (from, to) => from === null ? '—' : iso(from) === iso(to) ? iso(to) : iso(from) + ' – ' + iso(to);
  const period = span(data.from ?? data.end, data.end);
  const records = span(data.earliest, data.latest);
  const range = a ? (data.range === 'ytd' ? l.ytd : String(a.year)) : ui.ranges[data.range];
  const count = (n) => new Intl.NumberFormat(ui.locale).format(n);
  const money = (n) => new Intl.NumberFormat(ui.locale, {
    style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol',
  }).format(n);
  const percent = new Intl.NumberFormat(ui.locale, { style: 'percent', minimumFractionDigits: 1 }).format(data.cacheHit);
  const date = data.latest === null ? '—' : new Intl.DateTimeFormat(ui.locale, {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(data.latest);
  const allUnpriced = !data.pricedCount;
  if (allUnpriced && data.totalTokens) {
    t.models = {'zh-Hant':'模型',ko:'모델',es:'Modelo','pt-BR':'Modelo',en:'Model',zh:'模型',ja:'モデル'}[lang];
    t.amount = 'Token';
    t.coupon = {'zh-Hant':'快取讀取 Token',ko:'캐시 토큰',es:'Tokens en caché','pt-BR':'Tokens em cache',en:'Cached tokens',zh:'缓存读取 Token',ja:'キャッシュ読込トークン'}[lang];
  }
  const signature = ownerName(name).trim();
  const reviews = data.models.filter(m => m.autoReview);
  const models = data.models.filter(m => !m.autoReview);
  let rows = models;
  if (compact) {
    const eligible = models.filter(m => m.name && (allUnpriced || !m.unpriced || m.costUsd > 0));
    rows = eligible.slice(0,3);
    const rest = models.filter(m => !rows.includes(m));
    if (rest.length) {
      const sum = key => rest.reduce((n,m) => n + m[key],0);
      rows.push({name:ui.otherModel,tokens:sum('tokens'),costUsd:sum('costUsd'),unpriced:sum('unpriced')});
    }
  }
  rows = [...rows,...reviews];
  const unknown = {zh:'未识别模型','zh-Hant':'未識別模型',ko:'알 수 없는 모델',es:'Modelo desconocido','pt-BR':'Modelo desconhecido',en:'Unidentified model',ja:'未識別モデル'}[lang];
  let anonymousIndex = 0;
  const payment = covered && data.totalTokens > 0 ? t.paid : '';
  return {
    ui, t, tokensOnly: allUnpriced && !!data.totalTokens, period, records, tip: fun.tip, tipLabel: l.tip,
    award: { stamp: fun.title ? a.year + ' · ' + fun.title : awards[data.awardKey][lang].stamp, comment: noComment ? '' : comment || fun.comment },
    signature, owner: signature ? `${t.owner} · ${signature}` : '',
    range,
    total: count(data.totalTokens),
    models: rows.map((model) => ({
      name: model.autoReview ? {zh:'Codex 自动审查','zh-Hant':'Codex 自動審查',ko:'Codex 자동 검토',es:'Revisión de Codex','pt-BR':'Revisão do Codex',en:'Codex Auto-review',ja:'Codex 自動レビュー'}[lang] : model.name ?? (unknown + ' ' + ++anonymousIndex),
      tokens: count(model.tokens),
      amount: model.unpriced ? (model.costUsd ? money(model.costUsd) + ' + ?' : ui.unpriced) : money(model.costUsd),
    })),
    payment, paid: payment === t.paid,
    cost: allUnpriced ? ui.unpriced : money(data.costUsd),
    coupon: allUnpriced ? (data.totalTokens ? count(data.cachedTokens) : ui.unpriced) : money(data.savingsUsd),
    metrics: [[t.hits, percent], [t.sessions, count(data.activeSessions)],
      ...(a ? [[l.days, count(a.activeDays)], [l.top, a.topModel ?? (models.length ? unknown : '—')],
        [l.day, a.peakDay ? a.peakDay[0].slice(5) + ' · ' + count(a.peakDay[1]) : '—'],
        [l.month, a.peakMonth ? a.peakMonth[0] + ' · ' + count(a.peakMonth[1]) : '—'],
        [l.night, count(a.nightTokens)]] : []), [t.latest, date]],
  };
}

export function receiptText(data, settings, v = receiptView(data, settings)) {
  const { ui, t, award } = v;
  return [
    t.title, t.subtitle, v.owner, v.range, v.period, data.annual ? labels[settings.lang].records + " · " + v.records : "", `${t.tokens} · ${v.total}`,
    `${t.models} · ${t.amount}`,
    ...(v.models.length ? v.models.map(({ name, tokens, amount }) => v.tokensOnly ? `${name} · ${tokens}` : `${name} · ${tokens} · ${amount}`) : [t.empty]),
    `${t.coupon} · ${v.coupon}`,
    ...v.metrics.map(([k, value]) => `${k} · ${value}`),
    `${t.value} · ${v.cost}`, v.payment, v.tip ? v.tipLabel + ' · ' + v.tip : '',
    award.stamp, ...(settings.character ? [ui.character, award.comment] : []), t.footer,
    settings.showCredit ? 'agy-receipt' : '',
  ].filter(Boolean);
}

export function drawCard(canvas, data, settings, avatar, v = receiptView(data, settings)) {
  const { theme, lang, character, showCredit } = settings;
  const { ui, t, award } = v;
  const p = palettes[theme];
  const journal = theme === 'journal';
  const midnight = theme === 'midnight';
  const shop = theme === 'konbini';
  const photo = character && avatar;
  const left = journal ? 52 : 32;
  const right = 406;
  const content = right - left;
  const sans = lang==='zh-Hant' ? '"PingFang TC", "Microsoft JhengHei", sans-serif' : lang==='ko' ? handwriting.ko : 'system-ui, "PingFang SC", sans-serif';
  const mono = 'ui-monospace, Menlo, Consolas, monospace, '+sans;
  const display = journal ? handwriting[lang] : shop ? mono : sans;
  const body = shop ? mono : sans;
  const list = (journal ? 248 : 236) + (data.annual ? 41 : 22);
  const rowHeight = v.tokensOnly ? 23 : 35;
  const metrics = list + Math.max(1, v.models.length) * rowHeight + 17;
  const checkout = metrics + 46 + v.metrics.length * 18;
  const boxHeight = 40 + (v.paid ? 23 : 0) + (v.tip ? 23 : 0);
  const stamp = checkout + boxHeight + 32;
  const footer = stamp + (photo ? (journal ? 159 : 123) : 40);
  const height = footer + (shop ? 88 : 47) + (showCredit ? 20 : 0);
  canvas.width = width * 2;
  canvas.height = height * 2;
  const g = canvas.getContext('2d');
  g.scale(2, 2);

  const center = { align: 'center' };
  function box(x, y, w, h, radius, fill, stroke) {
    g.beginPath();
    g.roundRect(x, y, w, h, radius);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.stroke(); }
  }
  function text(value, x, y, { size = 13, weight = 500, color = p.ink, align = 'left', face = body, max = content } = {}) {
    g.font = `${weight} ${size}px ${face}`;
    // Prefer a smaller font over squeezing long localized headings.
    const measured = g.measureText(String(value)).width;
    if (measured > max && size >= 18) {
      const fit = Math.max(Math.floor(size * .7), Math.floor(size * max / measured));
      g.font = `${weight} ${fit}px ${face}`;
    }
    g.fillStyle = color;
    g.textAlign = align;
    g.fillText(value, x, y, max);
  }
  function pair(label, value, y, options = {}) {
    text(label, left + (options.inset ?? 0), y, { ...options, max: content - (options.space ?? 137) - 2*(options.inset ?? 0) });
    text(value, right - (options.inset ?? 0), y, { ...options, align: 'right', max: (options.space ?? 137) - 6 });
  }
  function rule(y, strong = false) {
    g.strokeStyle = p.rule;
    g.beginPath();
    if (journal) {
      g.moveTo(left, y);
      for (let x = left + 12; x <= right; x += 12) g.quadraticCurveTo(x - 6, y + ((x - left) % 24 ? -2.2 : 2.2), x, y);
    } else {
      g.setLineDash(shop ? (strong ? [6, 2] : [3, 4]) : []);
      g.moveTo(left, y + .5); g.lineTo(right, y + .5);
      if (shop && strong) { g.moveTo(left, y + 3.5); g.lineTo(right, y + 3.5); }
    }
    g.stroke();
    g.setLineDash([]);
  }
  function tape(x, y, w, h, tilt, label = '') {
    g.save();
    g.translate(x, y);
    g.rotate(tilt);
    box(-w / 2, -h / 2, w, h, 2, '#cca2ae77');
    g.save();
    g.clip();
    g.strokeStyle = '#fff9f2a6';
    g.beginPath();
    for (let i = -w / 2 - 12; i < w / 2; i += 6) {
      g.moveTo(i, h / 2); g.lineTo(i + 12, -h / 2);
    }
    g.stroke();
    g.restore();
    if (label) text(label, 0, 4, { ...center, size: 13, weight: 700, color: p.accent, face: display, max: w - 18 });
    g.restore();
  }
  function star(x, y, size) {
    g.beginPath(); g.moveTo(x, y - size);
    g.quadraticCurveTo(x + 1, y - 1, x + size * .7, y);
    g.quadraticCurveTo(x + 1, y + 1, x, y + size);
    g.quadraticCurveTo(x - 1, y + 1, x - size * .7, y);
    g.quadraticCurveTo(x - 1, y - 1, x, y - size);
    g.strokeStyle = '#a86680'; g.stroke();
  }

  if (shop) {
    g.beginPath();
    g.moveTo(0, 7);
    for (let x = 5; x <= width; x += 5) g.lineTo(x, x % 10 ? 1 : 7);
    g.lineTo(width, height - 7);
    for (let x = width - 5; x >= 0; x -= 5) g.lineTo(x, x % 10 ? height - 1 : height - 7);
    g.closePath();
    g.fillStyle = p.paper; g.fill();
  } else {
    box(1, 1, 438, height - 2, journal ? 14 : 13, p.paper, journal ? '#deccbb' : '#52526c');
  }
  g.save();
  g.clip();
  if (journal || shop) {
    let seed = 731;
    for (let i = 0; i < height * 10; i++) {
      seed = Math.imul(seed, 1664525) + 1013904223 | 0;
      const x = (seed >>> 0) % width;
      seed = Math.imul(seed, 1664525) + 1013904223 | 0;
      const y = (seed >>> 0) % height;
      g.fillStyle = i % 3 ? '#8c6c4410' : '#ffffff90';
      g.fillRect(x, y, .7, .7);
    }
  }
  if (journal) {
    g.fillStyle = '#a9899941';
    for (let y = 11; y < height; y += 12) {
      for (let x = 43; x < width; x += 12) {
        g.beginPath(); g.arc(x, y, .62, 0, Math.PI * 2); g.fill();
      }
    }
    g.strokeStyle = '#cbaeb467'; g.setLineDash([3, 4]); g.beginPath();
    g.moveTo(35, 0); g.lineTo(35, height); g.stroke(); g.setLineDash([]);
    for (let y = 45; y < height - 24; y += 51) box(13, y, 8, 8, 4, '#eadfd2', '#dfcec0');
  }
  g.restore();

  if (journal) {
    tape(124, 32, Math.min(178, Math.max(128, v.signature.length * 7 + 24)), 25, -.055, v.signature || v.range);
    if (v.signature) text(v.range, right, 38, { align: 'right', color: p.dim, size: 11 });
    text(t.title, left, 94, { size: 43, weight: 700, face: display, max: content - 21 });
    text(t.subtitle, left + 2, 119, { size: 15, face: display, color: p.dim });
    const highlight = Math.min(content - 25, 32 + v.total.length * 23);
    g.save(); g.translate(left - 2, 183); g.rotate(-.032);
    g.beginPath(); g.moveTo(2, 1); g.lineTo(highlight - 1, 0);
    g.lineTo(highlight, 16); g.lineTo(1, 18); g.closePath();
    g.fillStyle = '#f6c16e85'; g.fill(); g.restore();
    text(v.total, left, 192, { size: 51, weight: 750, face: display, max: content - 25 });
    text(t.tokens, left + 2, 215, { size: 12, weight: 700, color: p.accent });
    star(right - 14, 147, 9); star(right, 161, 4);
  } else {
    if (shop) {
      text(`${ui.serial} 042`, left, 32, { size: 10, color: p.dim, weight: 700 });
      if (character) text(`${ui.cashier}: ${lang === 'en' ? ui.character.toUpperCase() : ui.character}`, right, 32, { size: 10, color: p.dim, weight: 700, align: 'right' });
      rule(43);
    } else {
      box(11, 11, 418, height - 22, 8, null, '#30394f');
      box(left, 25, 5, 5, 1, p.accent);
      text(v.range, left + 14, 32, { size: 11, color: p.accent, weight: 700 });
    }
    if (v.owner) text(v.owner, shop ? 220 : right, shop ? 62 : 32, {
      align: shop ? 'center' : 'right', color: p.dim, size: 11, max: shop ? content : 220,
    });
    const align = shop ? center : {};
    const x = shop ? 220 : left;
    if (shop) text(t.subtitle, x, 83, { ...center, size: 18, weight: 850, color: p.accent });
    text(t.title, x, shop ? 125 : 107, { ...align, face: display, size: 44, weight: 850, color: midnight ? p.accent : p.ink });
    if (!shop) text(t.subtitle, x, 128, { ...align, size: 12, color: p.dim });
    rule(143, shop);
    text(v.total, x, 190, { ...align, size: 49, weight: 850 });
    text(shop ? `${t.tokens} / ${v.range}` : t.tokens, x, 211, { ...align, size: 11, weight: 650, color: p.dim });
  }

  const periodY = list - (data.annual ? 42 : 23);
  text(v.period, shop ? 220 : left, periodY, { ...(shop ? center : {}), size: 14, weight: 750, color: p.accent });
  if (data.annual) text(labels[lang].records + ' · ' + v.records, shop ? 220 : left, periodY+18, { ...(shop ? center : {}), size: 12 });
  rule(list - 11, shop);
  pair(t.models, t.amount, list + 6, { size: 11, weight: 750, color: p.dim });
  if (!v.models.length) text(t.empty, left, list + 31, { color: p.dim });
  v.models.forEach((model, index) => {
    const y = list + 28 + index * rowHeight;
    pair(model.name, v.tokensOnly ? model.tokens : model.amount, y, { size: 13, weight: 700 });
    if (!v.tokensOnly) text(model.tokens, left, y + 14, { size: 10, color: p.dim });
  });

  rule(metrics - 2, shop);
  pair(t.coupon, v.coupon, metrics + 19, { size: 13, color: p.accent, weight: 800 });
  v.metrics.forEach(([label, value], index) => pair(label, value, metrics + 40 + index * 18, { space: 202, size: 12, color: p.dim }));
  box(left - 5, checkout, content + 10, boxHeight, shop ? 0 : 8, p.soft);
  pair(t.value, v.cost, checkout + 25, { size: 18, weight: 850, inset: 7 });
  if (v.paid) {
    const amount = v.payment.match(/(?:US)?\$\s*0[.,]00$/u)?.[0] ?? '$0.00';
    pair(v.payment.slice(0, -amount.length).trimEnd(), amount, checkout + 49, { size: 15, weight: 850, color: p.accent, inset: 7 });
  }
  if (v.tip) pair(v.tipLabel, v.tip, checkout + boxHeight - 13, { size: 14, weight: 750, color:p.accent, inset:7 });

  g.save();
  g.translate(journal ? 323 : 220, stamp);
  g.rotate(journal ? .025 : shop ? -.075 : -.035);
  g.lineWidth = shop ? 1.5 : 1;
  box(-80, -13, 160, 26, shop ? 5 : 12, journal ? p.soft : p.paper, p.accent);
  if (shop) {
    g.lineWidth = .65;
    box(-76.5, -9.5, 153, 19, 3, null, '#ad5749');
    g.fillStyle = '#fbf2dfad';
    for (let i = 0; i < 56; i++) g.fillRect(i * 17 % 160 - 80, i * 13 % 27 - 13, 1.4, .65);
  }
  text(award.stamp, 0, 4, { ...center, size: 12, weight: 850, color: p.accent, max: 144 });
  g.restore();

  if (photo) {
    const portrait = journal ? 104 : 73;
    const y = stamp + (journal ? 26 : 29);
    const bubble = left + portrait + (journal ? 24 : 20);
    g.save();
    if (journal) {
      g.translate(left + portrait / 2, y + 54); g.rotate(-Math.PI / 90);
      g.shadowColor = '#5c3f402b'; g.shadowBlur = 5; g.shadowOffsetY = 3;
      box(-58, -60, 116, 126, 2, '#fffefb', '#eadbd3');
      g.shadowColor = 'transparent';
      g.drawImage(avatar, 0, 0, avatar.width, avatar.width, -52, -54, portrait, portrait);
      tape(-1, -60, 54, 15, .075);
    } else {
      box(left, y, portrait, portrait, midnight ? 10 : 4, '#faf7f3');
      g.save(); g.clip(); g.drawImage(avatar, 0, 0, avatar.width, avatar.width, left, y, portrait, portrait); g.restore();
    }
    g.restore();

    if (!award.comment) {
      text(ui.cashier, bubble, y + portrait / 2 - 6, { size: 12, color: p.dim });
      text(ui.character, bubble, y + portrait / 2 + 17, { size: 18, weight: 800, color: p.accent });
    } else {
      const top = y + (journal ? 15 : 0);
      box(bubble, top, right - bubble, 73, journal ? [15, 11, 17, 13] : 7, p.soft, journal ? '#cda9b8' : null);
      if (journal) {
        g.beginPath(); g.moveTo(bubble, top + 30); g.quadraticCurveTo(bubble - 5, top + 34, bubble - 10, top + 33);
        g.quadraticCurveTo(bubble - 6, top + 40, bubble, top + 42);
        g.fillStyle = p.soft; g.fill(); g.strokeStyle = '#cda9b8'; g.stroke();
      }
      text(ui.character, bubble + 12, top + 22, { size: 12, weight: 850, color: p.accent });
      const max = right - bubble - 24;
      g.font = `500 13px ${sans}`;
      const spaced = ['en','es','pt-BR','ko'].includes(lang);
      const parts = spaced ? award.comment.split(' ') : [...award.comment];
      const delimiter = spaced ? ' ' : '';
      let line = parts[0];
      let index = 1;
      for (; index < parts.length; index++) {
        const candidate = line + delimiter + parts[index];
        if (g.measureText(candidate).width > max) break;
        line = candidate;
      }
      if (!spaced && index < parts.length) {
        index = Math.min(index, Math.ceil(parts.length/2));
        while (index > 1 && /^[。！？，、…」】]/u.test(parts[index])) index--;
        line = parts.slice(0,index).join('');
      }
      text(line, bubble + 12, top + 43, { face: sans, max });
      if (index < parts.length) text(parts.slice(index).join(delimiter), bubble + 12, top + 60, { face: sans, max });
    }
  }

  rule(footer);
  if (shop) {
    const code = String(Math.trunc(data.totalTokens)).padStart(10, '0');
    const bars = Array.from({ length: 76 }, (_, i) => 1 + (Number(code[i % code.length]) + i * 7) % 4);
    const span = bars.reduce((n, bar) => n + bar + 2, -2);
    let x = (width - span) / 2;
    g.fillStyle = p.ink;
    for (const bar of bars) { g.fillRect(x, footer + 12, bar, 26); x += bar + 2; }
    text([...code].join(' '), 220, footer + 52, { ...center, size: 9, color: p.dim });
  }
  text(t.footer, 220, footer + (shop ? 71 : 26), {
    ...center, size: journal ? 14 : 11, color: midnight ? p.accent : p.dim, face: journal ? display : body,
  });
  if (showCredit) text('agy-receipt', 220, height - 15, { ...center, color: p.dim, size: 10 });
}
