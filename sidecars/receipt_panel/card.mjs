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
  konbini: { paper: '#fbf2df', ink: '#30241e', dim: '#70594c', accent: '#a1352c', rule: '#b49a81', soft: '#f1e2c8', green: '#235c40', gold: '#c7963e' },
  journal: { paper: '#fdf9f0', ink: '#403044', dim: '#69576c', accent: '#884962', rule: '#c8a8b3', soft: '#f4e5e9', green: '#2f6b4f', gold: '#d49e3d' },
  midnight: { paper: '#151b2a', ink: '#f0effa', dim: '#bdb5d4', accent: '#9af0cb', rule: '#595773', soft: '#252c42', green: '#5bd39e', gold: '#f4c76b' },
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
  const { theme, lang, character, showCredit, holiday } = settings;
  const { ui, t, award } = v;
  const refDate = new Date(data.end ?? Date.now());
  const isXmas = holiday === 'xmas' || (holiday !== 'none' && refDate.getMonth() === 11 && refDate.getDate() >= 15);
  const baseP = palettes[theme];
  const p = isXmas ? (
    theme === 'konbini'
      ? { paper: '#fbf5e8', ink: '#261e1a', dim: '#6d574b', accent: '#a81f28', rule: '#c49d7e', soft: '#e5efe7', softWarm: '#f7e1dc', green: '#195438', gold: '#d8a642' }
      : theme === 'journal'
        ? { paper: '#fcf7ec', ink: '#2b2420', dim: '#66584f', accent: '#ad232e', rule: '#b99b86', soft: '#e6f0e8', softWarm: '#f7e2df', green: '#1e573c', gold: '#d49b34' }
        : { paper: '#0c231c', ink: '#f8f5ec', dim: '#b4c9be', accent: '#f5cb6e', rule: '#3c6354', soft: '#14362b', softWarm: '#2a2224', green: '#64dba7', gold: '#f5cb6e', red: '#f05a67' }
  ) : baseP;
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

  const heroH = photo ? (journal ? 118 : 132) : 0;
  const xmasTopPad = isXmas ? (midnight ? 26 : shop ? 14 : 8) : 0;
  const totalBase = (journal ? 196 : 190) + xmasTopPad + heroH;
  const list = totalBase + (journal ? 54 : 46) + (data.annual ? 41 : 22);
  const rowHeight = v.tokensOnly ? 23 : 35;
  const metrics = list + Math.max(1, v.models.length) * rowHeight + 17;
  const checkout = metrics + 46 + v.metrics.length * 18;
  const boxHeight = 40 + (v.paid ? 23 : 0) + (v.tip ? 23 : 0);
  const stamp = checkout + boxHeight + 32;
  const footer = stamp + 40;
  const height = footer + (shop ? (isXmas ? 102 : 90) : 50) + (showCredit ? 20 : 0);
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
    box(-w / 2, -h / 2, w, h, 2, isXmas ? '#b9383c99' : '#cca2ae77');
    g.save();
    g.clip();
    g.strokeStyle = isXmas ? '#2c6b4d99' : '#fff9f2a6';
    g.lineWidth = isXmas ? 2.2 : 1;
    g.beginPath();
    for (let i = -w / 2 - 14; i < w / 2 + 4; i += isXmas ? 9 : 6) {
      g.moveTo(i, h / 2); g.lineTo(i + 12, -h / 2);
    }
    g.stroke();
    if (isXmas) {
      g.strokeStyle = '#fff9f0cc';
      g.lineWidth = 1;
      g.beginPath();
      for (let i = -w / 2 - 10; i < w / 2 + 4; i += 9) {
        g.moveTo(i, h / 2); g.lineTo(i + 12, -h / 2);
      }
      g.stroke();
    }
    g.restore();
    if (label) text(label, 0, 4, { ...center, size: 13, weight: 700, color: isXmas ? '#fffdf9' : p.accent, face: display, max: w - 18 });
    g.restore();
  }
  function star(x, y, size, color = '#a86680') {
    g.beginPath(); g.moveTo(x, y - size);
    g.quadraticCurveTo(x + 1, y - 1, x + size * .7, y);
    g.quadraticCurveTo(x + 1, y + 1, x, y + size);
    g.quadraticCurveTo(x - 1, y + 1, x - size * .7, y);
    g.quadraticCurveTo(x - 1, y - 1, x, y - size);
    g.strokeStyle = color; g.stroke();
  }
  function snow(x, y, r, color) {
    g.save();
    g.translate(x, y);
    g.strokeStyle = color;
    g.fillStyle = color;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const w = Math.max(.75, r * .11);
    // Crisp central hexagonal jewel core
    if (r >= 5.5) {
      g.lineWidth = w * .85;
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        const cx = Math.sin(a) * r * .26, cy = -Math.cos(a) * r * .26;
        i ? g.lineTo(cx, cy) : g.moveTo(cx, cy);
      }
      g.closePath();
      g.stroke();
    } else {
      g.beginPath(); g.arc(0, 0, r * .16, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 6; i++) {
      g.rotate(Math.PI / 3);
      // Primary crystal spine
      g.lineWidth = w;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r); g.stroke();
      // Outer & inner precision chevrons
      if (r >= 4.5) {
        g.lineWidth = w * .78;
        g.beginPath();
        g.moveTo(-r * .28, -r * .74); g.lineTo(0, -r * .52); g.lineTo(r * .28, -r * .74);
        g.stroke();
      }
      if (r >= 6.5) {
        g.lineWidth = w * .68;
        g.beginPath();
        g.moveTo(-r * .18, -r * .44); g.lineTo(0, -r * .30); g.lineTo(r * .18, -r * .44);
        g.stroke();
        // Finial diamond/dot at branch tip
        g.beginPath(); g.arc(0, -r, Math.max(.85, r * .1), 0, Math.PI * 2); g.fill();
      }
    }
    g.restore();
  }
  function holly(x, y, s = 1, tilt = 0) {
    g.save();
    g.translate(x, y);
    g.rotate(tilt);
    g.scale(s, s);
    for (const dir of [-1, 1]) {
      g.save();
      g.rotate(dir * 0.44);
      // True scalloped holly leaf silhouette
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(dir * 4.5, -5.8, dir * 8.5, -3.5);
      g.quadraticCurveTo(dir * 11.5, -5.2, dir * 15.5, -1.2);
      g.quadraticCurveTo(dir * 11.2, 1.5, dir * 10.2, 4.4);
      g.quadraticCurveTo(dir * 5.8, 2.2, 0, 0);
      g.closePath();
      g.fillStyle = dir < 0 ? '#1b583b' : '#256c49';
      g.fill();
      g.strokeStyle = '#123b27';
      g.lineWidth = .55;
      g.stroke();
      // Delicate central leaf vein
      g.strokeStyle = '#6db38b88';
      g.lineWidth = .55;
      g.beginPath(); g.moveTo(dir * 1.5, -.2); g.quadraticCurveTo(dir * 7, -.6, dir * 13, -1); g.stroke();
      g.restore();
    }
    // Glossy 3-berry cluster with depth
    for (const [bx, by] of [[0, -1.6], [-2.7, 1.5], [2.7, 1.5]]) {
      g.beginPath(); g.arc(bx, by, 2.4, 0, Math.PI * 2);
      g.fillStyle = '#a81c24'; g.fill();
      g.beginPath(); g.arc(bx - .3, by - .3, 1.9, 0, Math.PI * 2);
      g.fillStyle = '#d9323b'; g.fill();
      g.beginPath(); g.arc(bx - .8, by - .8, .65, 0, Math.PI * 2);
      g.fillStyle = '#ffe5e5'; g.fill();
    }
    g.restore();
  }
  function starburst(x, y, r, color) {
    g.save();
    g.translate(x, y);
    g.fillStyle = color;
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const rad = i % 2 === 0 ? r : r * .28;
      const px = Math.sin(a) * rad, py = -Math.cos(a) * rad;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.closePath();
    g.fill();
    g.restore();
  }
  function xmasTree(x, y, s = 1, neon = false) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    if (neon) {
      // Refined Art-Deco gold-foil layered evergreen emblem (no crude triangle doodle!)
      if (typeof g.createRadialGradient === 'function') {
        const halo = g.createRadialGradient(0, -18, 1, 0, -18, 12);
        if (halo && typeof halo.addColorStop === 'function') {
          halo.addColorStop(0, '#f5cb6e88');
          halo.addColorStop(1, '#f5cb6e00');
          g.fillStyle = halo;
          g.beginPath(); g.arc(0, -18, 12, 0, Math.PI * 2); g.fill();
        }
      }
      // Subtle trunk & pedestal
      g.fillStyle = '#c99b44';
      g.fillRect(-2, 13, 4, 5);
      g.strokeStyle = '#f5cb6e99';
      g.lineWidth = .9;
      g.beginPath(); g.moveTo(-7, 18.5); g.lineTo(7, 18.5); g.stroke();
      // 3 sculpted scalloped pine tiers with deep emerald fill + crisp gold-foil contour
      const tiers = [
        [0, -14, 8, -4, -2.5],
        [0, -7, 12.5, 4.5, 6.2],
        [0, 1, 16.5, 13, 14.5],
      ];
      for (const [tx, ty, hw, by, cy] of tiers) {
        g.beginPath();
        g.moveTo(tx, ty);
        g.quadraticCurveTo(tx + hw * .55, (ty + by) * .52, tx + hw, by);
        g.quadraticCurveTo(tx + hw * .48, cy, tx, by - 1.2);
        g.quadraticCurveTo(tx - hw * .48, cy, tx - hw, by);
        g.quadraticCurveTo(tx - hw * .55, (ty + by) * .52, tx, ty);
        g.closePath();
        g.fillStyle = '#154735';
        g.fill();
        g.strokeStyle = '#e5be63';
        g.lineWidth = .95;
        g.stroke();
      }
      // Delicate golden garland swag across tiers
      g.strokeStyle = '#f5cb6eaa';
      g.lineWidth = .75;
      g.beginPath(); g.moveTo(-6, -2); g.quadraticCurveTo(0, 1.5, 7, -1.5); g.stroke();
      g.beginPath(); g.moveTo(-10, 7); g.quadraticCurveTo(0, 11, 11, 6.5); g.stroke();
      // Refined 4-point star topper
      starburst(0, -17.5, 5.2, '#f5cb6e');
      // Jewel ornaments with tiny specular highlights
      for (const [ox, oy, c] of [[-3.5, 1, '#f05a67'], [4.2, 2.5, '#f5cb6e'], [-6.5, 9.5, '#f5cb6e'], [5.5, 10, '#f05a67'], [0, -6.5, '#fff4d4']]) {
        g.beginPath(); g.arc(ox, oy, 1.55, 0, Math.PI * 2); g.fillStyle = c; g.fill();
        g.beginPath(); g.arc(ox - .45, oy - .45, .45, 0, Math.PI * 2); g.fillStyle = '#ffffffcc'; g.fill();
      }
      g.restore();
      return;
    }
    // Layered botanical fir with two-tone volume, scalloped boughs & pearl garland
    g.fillStyle = '#6f482c';
    g.fillRect(-3.8, 17, 7.6, 9);
    g.fillStyle = '#563620';
    g.fillRect(0, 17, 3.8, 9);
    const layers = [
      [0, -21, 11.5, -5.5, -3.5],
      [0, -12, 16.5, 6.5, 8.8],
      [0, -1, 22, 18.5, 21],
    ];
    for (const [tx, ty, hw, by, cy] of layers) {
      // Full scalloped silhouette
      g.beginPath();
      g.moveTo(tx, ty);
      g.quadraticCurveTo(tx + hw * .58, (ty + by) * .54, tx + hw, by);
      g.quadraticCurveTo(tx + hw * .48, cy, tx, by - 1.4);
      g.quadraticCurveTo(tx - hw * .48, cy, tx - hw, by);
      g.quadraticCurveTo(tx - hw * .58, (ty + by) * .54, tx, ty);
      g.closePath();
      g.fillStyle = '#246646';
      g.fill();
      // Right-half shadow plane for crisp illustrative depth
      g.save();
      g.clip();
      g.fillStyle = '#174831';
      g.fillRect(0, ty - 2, hw + 2, cy - ty + 6);
      g.restore();
    }
    // Warm golden garland swags
    g.strokeStyle = '#f3cd6e';
    g.lineWidth = 1.25;
    g.beginPath(); g.moveTo(-7.5, -6); g.quadraticCurveTo(0, -1.5, 9, -5.5); g.stroke();
    g.beginPath(); g.moveTo(-12.5, 5.5); g.quadraticCurveTo(0, 11.5, 13.5, 6.5); g.stroke();
    g.beginPath(); g.moveTo(-16, 15.5); g.quadraticCurveTo(0, 20.5, 16.5, 16); g.stroke();
    // Crisp 4-point gold star topper
    starburst(0, -24, 6.2, '#e8b339');
    starburst(0, -24, 3.2, '#fff2c2');
    // Glossy ornaments
    for (const [ox, oy, c] of [[-5, 1, '#c92b33'], [6.5, 4, '#f3c44d'], [-8.5, 13.5, '#f3c44d'], [5.5, 14.5, '#c92b33'], [1.5, -8.5, '#fff4d6'], [-1.5, 10.5, '#fff4d6']]) {
      g.beginPath(); g.arc(ox, oy, 2.2, 0, Math.PI * 2); g.fillStyle = c; g.fill();
      g.beginPath(); g.arc(ox - .6, oy - .6, .65, 0, Math.PI * 2); g.fillStyle = '#ffffffcc'; g.fill();
    }
    g.restore();
  }
  function giftBox(x, y, w, h, bodyCol, ribbonCol) {
    g.save();
    g.translate(x, y);
    // Box body with subtle lid overhang & right-side shade
    box(-w / 2, -h / 2 + 2.5, w, h - 2.5, 1.8, bodyCol, '#00000018');
    g.fillStyle = '#00000016';
    g.fillRect(0, -h / 2 + 2.5, w / 2, h - 2.5);
    // Lid
    box(-w / 2 - 1, -h / 2, w + 2, 4.2, 1.4, bodyCol, '#00000018');
    g.fillStyle = '#ffffff1c';
    g.fillRect(-w / 2 - .5, -h / 2 + .5, w + 1, 1.4);
    // Satin vertical & horizontal ribbon
    g.fillStyle = ribbonCol;
    g.fillRect(-1.8, -h / 2, 3.6, h);
    g.fillRect(-w / 2, -.6, w, 2.8);
    // Sculpted bow loops
    g.strokeStyle = ribbonCol;
    g.lineWidth = 1.5;
    g.beginPath();
    if (typeof g.ellipse === 'function') {
      g.ellipse(-3.4, -h / 2 - 2.2, 3.4, 2.1, -.42, 0, Math.PI * 2);
      g.ellipse(3.4, -h / 2 - 2.2, 3.4, 2.1, .42, 0, Math.PI * 2);
    } else {
      g.arc(-3.2, -h / 2 - 2.2, 2.4, 0, Math.PI * 2);
      g.arc(3.2, -h / 2 - 2.2, 2.4, 0, Math.PI * 2);
    }
    g.stroke();
    g.fillStyle = ribbonCol;
    g.beginPath(); g.arc(0, -h / 2 - 1, 1.4, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  function candyCane(x, y, s = 1, tilt = -.35) {
    g.save();
    g.translate(x, y);
    g.rotate(tilt);
    g.scale(s, s);
    g.lineCap = 'round';
    // Soft shadow behind cane
    g.lineWidth = 5.4;
    g.strokeStyle = '#0000001a';
    g.beginPath(); g.moveTo(.8, 12.8); g.lineTo(.8, -4.2); g.arc(5.8, -4.2, 5, Math.PI, 0, false); g.stroke();
    // Porcelain-white candy body
    g.lineWidth = 4.6;
    g.strokeStyle = '#fffaf2';
    g.beginPath(); g.moveTo(0, 12); g.lineTo(0, -5); g.arc(5, -5, 5, Math.PI, 0, false); g.stroke();
    // Crisp crimson stripes
    g.lineWidth = 3.2;
    g.strokeStyle = '#c4222b';
    g.setLineDash([3.2, 4.2]);
    g.beginPath(); g.moveTo(0, 12); g.lineTo(0, -5); g.arc(5, -5, 5, Math.PI, 0, false); g.stroke();
    g.setLineDash([]);
    // Glossy specular rim along cane
    g.lineWidth = .9;
    g.strokeStyle = '#ffffffaa';
    g.beginPath(); g.moveTo(-1, 11); g.lineTo(-1, -5); g.arc(5, -5, 6, Math.PI, Math.PI * 1.65, false); g.stroke();
    g.restore();
  }
  function ornament(x, topY, drop, r, col) {
    g.save();
    // Fine gold hanging thread
    g.strokeStyle = '#e5be6388';
    g.lineWidth = .85;
    g.beginPath(); g.moveTo(x, topY); g.lineTo(x, topY + drop); g.stroke();
    // Brass crown cap & ring
    g.strokeStyle = '#f5cb6e';
    g.lineWidth = .9;
    g.beginPath(); g.arc(x, topY + drop - 1.5, 1.8, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#d9ae52';
    g.fillRect(x - 2.8, topY + drop - .5, 5.6, 3.2);
    const cy = topY + drop + r + 1.5;
    // 3D shaded glass bauble sphere
    if (typeof g.createRadialGradient === 'function') {
      const grad = g.createRadialGradient(x - r * .34, cy - r * .34, r * .1, x, cy, r * 1.05);
      if (grad && typeof grad.addColorStop === 'function') {
        grad.addColorStop(0, '#ffffffdd');
        grad.addColorStop(0.28, col);
        grad.addColorStop(1, '#091410');
        g.fillStyle = grad;
      } else {
        g.fillStyle = col;
      }
    } else {
      g.fillStyle = col;
    }
    g.beginPath(); g.arc(x, cy, r, 0, Math.PI * 2); g.fill();
    // Subtle gold equatorial filigree band
    g.save();
    g.beginPath(); g.arc(x, cy, r, 0, Math.PI * 2); g.clip();
    g.strokeStyle = '#f5cb6e66';
    g.lineWidth = .85;
    g.beginPath(); g.moveTo(x - r, cy); g.quadraticCurveTo(x, cy + r * .35, x + r, cy); g.stroke();
    g.restore();
    // Crisp specular glass glint
    g.fillStyle = '#ffffffcc';
    g.beginPath(); g.arc(x - r * .32, cy - r * .32, r * .2, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  function pineGarland(x, y, flip = 1) {
    g.save();
    g.translate(x, y);
    g.scale(flip, 1);
    // Refined gold-trimmed evergreen sprig for deep crimson banner
    g.strokeStyle = '#e5be63cc';
    g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(22, 5, 44, -2); g.stroke();
    for (let i = 4; i <= 40; i += 5.5) {
      g.strokeStyle = i % 11 === 0 ? '#f5d27acc' : '#43966bcc';
      g.lineWidth = 1.05;
      g.beginPath(); g.moveTo(i, 1.5); g.lineTo(i - 4.5, -5.5); g.stroke();
      g.beginPath(); g.moveTo(i, 1.5); g.lineTo(i - 2.5, 8.5); g.stroke();
    }
    holly(16, 2, .82, .15);
    starburst(36, 1.5, 4.2, '#f5d27a');
    g.restore();
  }
  function fairyLights(topY) {
    g.save();
    // Main swag
    g.strokeStyle = '#5c8573';
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(12, topY);
    g.bezierCurveTo(130, topY + 26, 310, topY + 26, 428, topY);
    g.stroke();
    // Subtle second higher strand
    g.strokeStyle = '#3f635499';
    g.lineWidth = .9;
    g.beginPath();
    g.moveTo(12, topY + 6);
    g.bezierCurveTo(150, topY + 15, 290, topY + 15, 428, topY + 6);
    g.stroke();
    const bulbs = [
      [38, topY + 5, '#ffd166'], [82, topY + 12, '#ff5c6c'], [128, topY + 16, '#64e3ac'],
      [174, topY + 19, '#ffd166'], [220, topY + 19, '#ff5c6c'], [266, topY + 19, '#ffd166'],
      [312, topY + 16, '#64e3ac'], [358, topY + 12, '#ff5c6c'], [402, topY + 5, '#ffd166'],
    ];
    for (const [bx, by, col] of bulbs) {
      if (typeof g.createRadialGradient === 'function') {
        const grad = g.createRadialGradient(bx, by + 4, 1, bx, by + 4, 24);
        if (grad && typeof grad.addColorStop === 'function') {
          grad.addColorStop(0, col + 'dd');
          grad.addColorStop(0.45, col + '44');
          grad.addColorStop(1, col + '00');
          g.fillStyle = grad;
          g.beginPath(); g.arc(bx, by + 4, 24, 0, Math.PI * 2); g.fill();
        }
      }
      g.fillStyle = '#c5a55b';
      g.fillRect(bx - 1.6, by - 1, 3.2, 2.8);
      g.fillStyle = col;
      if (typeof g.ellipse === 'function') {
        g.beginPath(); g.ellipse(bx, by + 4.8, 3.5, 5, 0, 0, Math.PI * 2); g.fill();
      } else {
        g.beginPath(); g.arc(bx, by + 4.8, 3.8, 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = '#ffffffef';
      g.beginPath(); g.arc(bx - 1, by + 3, 1.1, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }
  function drawHero(yTop) {
    if (!photo) return;
    const portrait = 120;
    const bubble = left + portrait + (journal ? 16 : 14);
    const bubbleW = right - bubble;
    // Uniform tight bust-up crop across all 3 themes so the avatar fills the frame boldly like a true portrait
    const padX = Math.round(avatar.width * 0.11);
    const padTop = Math.round(avatar.height * 0.085);
    const cropW = avatar.width - padX * 2;
    const cropH = avatar.height - padTop - Math.round(avatar.height * 0.03);
    g.save();
    if (journal) {
      g.translate(left + portrait / 2, yTop + portrait / 2 + 1);
      g.rotate(-0.02);
      g.shadowColor = '#5c3f4024'; g.shadowBlur = 5; g.shadowOffsetY = 2.5;
      box(-portrait / 2 - 3, -portrait / 2 - 3, portrait + 6, portrait + 8, 4, '#fffefb', isXmas ? '#c9a6a0' : '#eadbd3');
      g.shadowColor = 'transparent';
      box(-portrait / 2, -portrait / 2, portrait, portrait, 2, isXmas ? '#f4ede0' : '#faf4ee', isXmas ? '#e4d5be' : '#eee2d8');
      g.save();
      g.beginPath(); g.roundRect(-portrait / 2, -portrait / 2, portrait, portrait, 2); g.clip();
      g.drawImage(avatar, padX, padTop, cropW, cropH, -portrait / 2, -portrait / 2 - 2, portrait, portrait + 2);
      g.restore();
      tape(0, -portrait / 2 - 3, 48, 12, .04);
      if (isXmas) {
        holly(portrait / 2 - 1, portrait / 2 + 1, .82, .2);
        star(-portrait / 2 + 7, -portrait / 2 + 8, 4.5, p.gold);
      }
    } else if (shop) {
      box(left, yTop, portrait, portrait, 10, isXmas ? '#fff8eb' : '#fff9ee', isXmas ? '#a81f28' : '#d6bfa3');
      if (isXmas) {
        g.lineWidth = 1.2;
        box(left + 3, yTop + 3, portrait - 6, portrait - 6, 8, null, '#d8a642aa');
        g.lineWidth = 1;
      }
      g.save();
      g.beginPath(); g.roundRect(left + 1, yTop + 1, portrait - 2, portrait - 2, 9); g.clip();
      g.drawImage(avatar, padX, padTop, cropW, cropH, left + 1, yTop - 1, portrait - 2, portrait);
      g.restore();
      if (isXmas) {
        holly(left + portrait - 5, yTop + 5, .92, .25);
        candyCane(left + 10, yTop + 14, .8, -.4);
      }
    } else {
      box(left, yTop, portrait, portrait, 12, isXmas ? '#2b1318' : '#1c243a', isXmas ? '#f5cb6e' : '#4a5474');
      if (isXmas) {
        g.lineWidth = 1.2;
        box(left + 3, yTop + 3, portrait - 6, portrait - 6, 10, null, '#f05a6788');
        g.lineWidth = 1;
      }
      g.save();
      g.beginPath(); g.roundRect(left + 1, yTop + 1, portrait - 2, portrait - 2, 11); g.clip();
      g.drawImage(avatar, padX, padTop, cropW, cropH, left + 1, yTop - 1, portrait - 2, portrait);
      g.restore();
      if (isXmas) {
        snow(left + portrait - 13, yTop + 14, 6.5, '#f5cb6eee');
        snow(left + 13, yTop + 16, 4.2, '#ffffff88');
        holly(left + portrait - 6, yTop + portrait - 4, .82, -.2);
      }
    }
    g.restore();

    if (!award.comment) {
      text(ui.cashier, bubble, yTop + portrait / 2 - 8, { size: 12, color: p.dim });
      text(ui.character, bubble, yTop + portrait / 2 + 18, { size: 20, weight: 850, color: p.accent });
    } else {
      const max = bubbleW - 24;
      g.font = `500 13px ${sans}`;
      const spaced = ['en','es','pt-BR','ko'].includes(lang);
      const parts = spaced ? award.comment.split(' ') : [...award.comment];
      const delimiter = spaced ? ' ' : '';
      const lines = [];
      if (!spaced && g.measureText(award.comment).width > max && g.measureText(award.comment).width <= max * 1.9) {
        let mid = Math.ceil(parts.length / 2);
        while (mid > 1 && /^[。！？，、…」】?]/u.test(parts[mid])) mid--;
        lines.push(parts.slice(0, mid).join(''), parts.slice(mid).join(''));
      } else {
        let cur = '';
        for (const part of parts) {
          const cand = cur ? cur + delimiter + part : part;
          if (g.measureText(cand).width > max && cur) {
            lines.push(cur);
            cur = part;
            if (lines.length === 2) break;
          } else {
            cur = cand;
          }
        }
        if (cur && lines.length < 3) lines.push(cur);
      }
      const bh = lines.length >= 3 ? 96 : 82;
      const top = yTop + Math.round((portrait - bh) / 2);
      const bubbleBorder = journal ? (isXmas ? '#8db89d' : '#cda9b8') : (isXmas ? (midnight ? '#f5cb6e66' : '#9cc0a9') : null);
      box(bubble, top, bubbleW, bh, journal ? [15, 12, 16, 12] : 9, p.soft, bubbleBorder);
      if (journal || shop) {
        g.beginPath();
        g.moveTo(bubble, top + Math.round(bh * 0.38));
        g.quadraticCurveTo(bubble - 6, top + Math.round(bh * 0.43), bubble - 10, top + Math.round(bh * 0.42));
        g.quadraticCurveTo(bubble - 6, top + Math.round(bh * 0.52), bubble, top + Math.round(bh * 0.54));
        g.fillStyle = p.soft; g.fill();
        if (bubbleBorder) { g.strokeStyle = bubbleBorder; g.stroke(); }
      }
      const nameColor = midnight && isXmas ? p.gold : p.accent;
      text(ui.character, bubble + 12, top + 22, { size: 13, weight: 850, color: nameColor });
      lines.forEach((ln, idx) => text(ln, bubble + 12, top + 44 + idx * 18, { face: sans, size: 13, max }));
    }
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
    box(1, 1, 438, height - 2, journal ? 14 : 13, p.paper, journal ? (isXmas ? '#1e573c88' : '#deccbb') : (isXmas ? '#d8a64299' : '#52526c'));
  }
  g.save();
  g.clip();
  if (isXmas && midnight) {
    // Rich deep Christmas pine night gradient + warm festive hearth glow at top
    if (typeof g.createLinearGradient === 'function') {
      const bg = g.createLinearGradient(0, 0, 0, height);
      if (bg && typeof bg.addColorStop === 'function') {
        bg.addColorStop(0, '#123328');
        bg.addColorStop(0.32, '#0c231c');
        bg.addColorStop(1, '#071511');
        g.fillStyle = bg;
        g.fillRect(0, 0, width, height);
      }
    }
    if (typeof g.createRadialGradient === 'function') {
      const glow = g.createRadialGradient(220, 40, 20, 220, 90, 290);
      if (glow && typeof glow.addColorStop === 'function') {
        glow.addColorStop(0, '#a8232d48');
        glow.addColorStop(0.55, '#c78c321c');
        glow.addColorStop(1, '#00000000');
        g.fillStyle = glow;
        g.fillRect(0, 0, width, 360);
      }
    }
  }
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
  if (isXmas && shop) {
    // Bold full-width Christmas crimson header banner (instant thumbnail recognition!)
    const bannerTop = 20;
    const bannerBot = 148;
    if (typeof g.createLinearGradient === 'function') {
      const hg = g.createLinearGradient(0, bannerTop, 0, bannerBot);
      if (hg && typeof hg.addColorStop === 'function') {
        hg.addColorStop(0, '#a61e26');
        hg.addColorStop(1, '#7f141c');
        g.fillStyle = hg;
      } else {
        g.fillStyle = '#991b23';
      }
    } else {
      g.fillStyle = '#991b23';
    }
    g.fillRect(0, bannerTop, width, bannerBot - bannerTop);
    // Subtle diagonal tartan sheen inside the crimson header
    g.save();
    g.beginPath(); g.rect(0, bannerTop, width, bannerBot - bannerTop); g.clip();
    g.strokeStyle = '#ffffff0d';
    g.lineWidth = 10;
    for (let x = -120; x < width + 120; x += 28) {
      g.beginPath(); g.moveTo(x, bannerTop); g.lineTo(x + 90, bannerBot); g.stroke();
    }
    g.restore();
    // Gold trim lines top & bottom of crimson banner
    g.fillStyle = '#e5be63';
    g.fillRect(0, bannerTop, width, 2.5);
    g.fillRect(0, bannerBot - 2.5, width, 2.5);
    // Green & gold candy-stripe ribbon along top and bottom jagged edges
    for (let x = -14; x < width + 14; x += 18) {
      const idx = Math.floor((x + 14) / 18);
      g.fillStyle = idx % 2 === 0 ? '#195438' : '#b8242c';
      g.beginPath(); g.moveTo(x, 8); g.lineTo(x + 10, 8); g.lineTo(x + 4, 19); g.lineTo(x - 6, 19); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x, height - 20); g.lineTo(x + 10, height - 20); g.lineTo(x + 4, height - 9); g.lineTo(x - 6, height - 9); g.closePath(); g.fill();
    }
    // Pine garlands flanking the title inside crimson banner
    pineGarland(30, 88, 1);
    pineGarland(width - 30, 88, -1);
    // Festive snowflakes in the crimson banner (gold/snow) and around lower stamp
    snow(42, 128, 7, '#f5d27aaa');
    snow(398, 126, 7.5, '#ffffff77');
    snow(78, 66, 5, '#ffffff55');
    snow(362, 66, 5, '#f5d27a88');
    snow(88, stamp, 8, '#19543888');
    snow(352, stamp, 8, '#a81f2888');
    starburst(112, stamp, 3, '#d8a642cc');
    starburst(328, stamp, 3, '#d8a642cc');
    candyCane(50, stamp + 2, .96, .25);
    giftBox(390, stamp + 2, 19, 16, '#b8242c', '#f2c14e');
  }
  if (journal) {
    if (isXmas) {
      // Soft festive tartan-tinted top band + bold Christmas forest-green spine
      g.fillStyle = '#1e573c18';
      g.fillRect(35, 0, width - 35, 132);
      g.strokeStyle = '#ad232e1a';
      g.lineWidth = 12;
      for (let x = 60; x < width; x += 48) {
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 132); g.stroke();
      }
      g.lineWidth = 8;
      for (let y = 26; y < 132; y += 44) {
        g.beginPath(); g.moveTo(35, y); g.lineTo(width, y); g.stroke();
      }
      g.lineWidth = 1;
      // Rich Christmas forest-green binding spine on left
      g.fillStyle = '#1a4f36';
      g.fillRect(0, 0, 35, height);
      g.fillStyle = '#d49b34';
      g.fillRect(34, 0, 2, height);
    }
    g.fillStyle = isXmas ? '#1e573c28' : '#a9899941';
    for (let y = 11; y < height; y += 12) {
      for (let x = 43; x < width; x += 12) {
        g.beginPath(); g.arc(x, y, .65, 0, Math.PI * 2); g.fill();
      }
    }
    if (!isXmas) {
      g.strokeStyle = '#cbaeb467'; g.setLineDash([3, 4]); g.beginPath();
      g.moveTo(35, 0); g.lineTo(35, height); g.stroke(); g.setLineDash([]);
    }
    for (let y = 45; y < height - 24; y += 51) box(13, y, 8, 8, 4, isXmas ? '#fcf7ec' : '#eadfd2', isXmas ? '#d49b34' : '#dfcec0');
    if (isXmas) {
      // Rich Christmas journal corners: lush tree + 2 gifts + festive red/gold ribbon band at bottom
      xmasTree(right - 22, 86, 1.32);
      giftBox(right - 47, 108, 15, 13, '#b8242c', '#f2c14e');
      giftBox(right - 2, 110, 13, 11, '#1e573c', '#f2c14e');
      snow(336, 62, 7.5, '#d49b34aa');
      snow(354, 124, 5.5, '#ad232e66');
      snow(276, 36, 6, '#1e573c66');
      snow(82, stamp, 8, '#1e573c88');
      snow(364, stamp, 8, '#ad232e77');
      starburst(108, stamp, 3.2, '#d49b34cc');
      starburst(338, stamp, 3.2, '#d49b34cc');
      // Subtle festive bottom border strip
      g.fillStyle = '#ad232e';
      g.fillRect(36, height - 10, width - 36, 10);
      g.fillStyle = '#d49b34';
      g.fillRect(36, height - 12, width - 36, 2);
      holly(right - 14, footer + 18, 1.0, -.2);
      candyCane(64, footer + 20, .9, -.35);
    }
  }
  if (isXmas && midnight) {
    fairyLights(12);
    // Hang ornaments in the open right sky below the owner text (y=58+) so they never overlap text
    ornament(342, 56, 18, 8, '#e63946');
    ornament(374, 56, 38, 9.5, '#f5cb6e');
    ornament(402, 56, 14, 6.5, '#52d69a');
    for (const [sx, sy, sr, col] of [
      [52, 68, 7.5, '#ffffff88'], [168, 64, 5.2, '#f5cb6e88'], [304, 86, 6.8, '#ffffff66'],
      [320, 124, 5.8, '#64dba788'], [394, 134, 7, '#f5cb6e99'],
      [48, 296, 6.2, '#ffffff55'], [394, 294, 7.2, '#f5cb6e77'],
      [62, stamp, 8.2, '#64dba799'], [378, stamp, 8.2, '#f5cb6e99'],
    ]) {
      snow(sx, sy, sr, col);
    }
    // Delicate symmetrical gold-foil flourish lines flanking the stamp
    g.strokeStyle = '#f5cb6e44';
    g.lineWidth = .85;
    g.beginPath(); g.moveTo(82, stamp); g.lineTo(118, stamp); g.moveTo(322, stamp); g.lineTo(358, stamp); g.stroke();
    starburst(100, stamp, 3.2, '#f5cb6eaa');
    starburst(340, stamp, 3.2, '#f5cb6eaa');
    xmasTree(386, footer + 22, .76, true);
  }
  g.restore();

  const xmasTag = { en: '★ XMAS EDITION', zh: '✦ 圣诞限定', 'zh-Hant': '✦ 聖誕限定', ja: '✦ 聖夜限定', ko: '✦ 크리스마스 한정', es: '★ EDICIÓN NAVIDAD', 'pt-BR': '★ EDIÇÃO NATAL' }[lang] || '★ XMAS';

  if (journal) {
    tape(124, 34, Math.min(178, Math.max(128, v.signature.length * 7 + 28)), 25, -.055, v.signature || v.range);
    if (isXmas) {
      text(xmasTag, right, 32, { align: 'right', color: p.accent, size: 11, weight: 800 });
      if (v.signature) text(v.range, right, 47, { align: 'right', color: p.green, size: 10, weight: 700 });
    } else if (v.signature) {
      text(v.range, right, 38, { align: 'right', color: p.dim, size: 11 });
    }
    text(t.title, left, 96, { size: 42, weight: 750, face: display, color: isXmas ? p.accent : p.ink, max: content - (isXmas ? 46 : 21) });
    text(t.subtitle, left + 2, 121, { size: 15, face: display, color: isXmas ? p.green : p.dim });
    if (photo) drawHero(140);
    const totalY = totalBase;
    const highlight = Math.min(content - 25, 32 + v.total.length * 23);
    g.save(); g.translate(left - 2, totalY - 9); g.rotate(-.032);
    g.beginPath(); g.moveTo(2, 1); g.lineTo(highlight - 1, 0);
    g.lineTo(highlight, 16); g.lineTo(1, 18); g.closePath();
    g.fillStyle = isXmas ? '#f2c15599' : '#f6c16e85'; g.fill(); g.restore();
    text(v.total, left, totalY, { size: 51, weight: 750, face: display, color: isXmas ? p.green : p.ink, max: content - 25 });
    text(t.tokens, left + 2, totalY + 23, { size: 12, weight: 750, color: p.accent });
    star(right - 14, totalY - 45, 9, isXmas ? p.gold : '#a86680');
    star(right, totalY - 31, 4, isXmas ? p.accent : '#a86680');
  } else {
    if (shop) {
      const topY = isXmas ? 39 : 32;
      const topCol = isXmas ? '#f9e3c6' : p.dim;
      text(`${ui.serial} 042`, left, topY, { size: 10, color: topCol, weight: 700 });
      if (isXmas) text(xmasTag, 220, topY, { ...center, size: 10, color: '#f7d57e', weight: 850 });
      if (character) text(`${ui.cashier}: ${lang === 'en' ? ui.character.toUpperCase() : ui.character}`, right, topY, { size: 10, color: topCol, weight: 700, align: 'right' });
      if (isXmas) {
        g.strokeStyle = '#f5d27a55'; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(left, topY + 10); g.lineTo(right, topY + 10); g.stroke(); g.setLineDash([]);
      } else {
        rule(topY + 11);
      }
    } else {
      box(11, 11, 418, height - 22, 8, null, isXmas ? '#d8a64266' : '#30394f');
      const metaY = isXmas ? 48 : 32;
      box(left, metaY - 7, 5, 5, 1, isXmas ? p.red : p.accent);
      text(v.range + (isXmas ? '   ' + xmasTag : ''), left + 14, metaY, { size: 11, color: isXmas ? p.gold : p.accent, weight: 750 });
    }
    const yOff = xmasTopPad;
    if (v.owner) text(v.owner, shop ? 220 : right, shop ? (65 + yOff) : (isXmas ? 48 : 32), {
      align: shop ? 'center' : 'right', color: shop && isXmas ? '#f9e0c0' : p.dim, size: 11, max: shop ? content : 180,
    });
    const align = shop ? center : {};
    const x = shop ? 220 : left;
    if (shop) text(t.subtitle, x, 85 + yOff, { ...center, size: 18, weight: 850, color: isXmas ? '#f7d57e' : p.accent });
    text(t.title, x, (shop ? 124 : 104) + yOff, { ...align, face: display, size: 44, weight: 850, color: midnight ? p.accent : (isXmas ? '#fffaf0' : p.ink) });
    if (!shop) text(t.subtitle, x, 125 + yOff, { ...align, size: 12, color: p.dim });
    if (photo) {
      drawHero((shop ? 145 : 138) + yOff);
      rule(totalBase - 47, shop);
    } else {
      rule(143 + yOff, shop);
    }
    text(v.total, x, totalBase, { ...align, size: 49, weight: 850, color: shop && isXmas ? p.green : p.ink });
    text(shop ? `${t.tokens} / ${v.range}` : t.tokens, x, totalBase + 21, { ...align, size: 11, weight: 650, color: isXmas && shop ? p.accent : p.dim });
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
  pair(t.coupon, v.coupon, metrics + 19, { size: 13, color: isXmas && !midnight ? p.green : p.accent, weight: 800 });
  v.metrics.forEach(([label, value], index) => pair(label, value, metrics + 40 + index * 18, { space: 202, size: 12, color: p.dim }));
  box(left - 5, checkout, content + 10, boxHeight, shop ? 4 : 8, isXmas && p.softWarm ? p.softWarm : p.soft, isXmas ? (midnight ? '#f5cb6e66' : '#a81f2855') : null);
  pair(t.value, v.cost, checkout + 25, { size: 18, weight: 850, inset: 7 });
  if (v.paid) {
    const amount = v.payment.match(/(?:US)?\$\s*0[.,]00$/u)?.[0] ?? '$0.00';
    pair(v.payment.slice(0, -amount.length).trimEnd(), amount, checkout + 49, { size: 15, weight: 850, color: p.accent, inset: 7 });
  }
  if (v.tip) pair(v.tipLabel, v.tip, checkout + boxHeight - 13, { size: 14, weight: 750, color: p.accent, inset: 7 });

  g.save();
  g.translate(220, stamp);
  g.rotate(journal ? .02 : shop ? -.055 : -.025);
  g.lineWidth = shop ? 1.5 : 1;
  const stampStroke = isXmas && midnight ? p.gold : p.accent;
  box(-86, -13, 172, 26, shop ? 5 : 12, journal ? p.soft : p.paper, stampStroke);
  if (shop) {
    g.lineWidth = .65;
    box(-82.5, -9.5, 165, 19, 3, null, isXmas ? p.green : '#ad5749');
    g.fillStyle = '#fbf2dfad';
    for (let i = 0; i < 56; i++) g.fillRect(i * 17 % 172 - 86, i * 13 % 27 - 13, 1.4, .65);
  }
  text(award.stamp, 0, 4, { ...center, size: 12, weight: 850, color: stampStroke, max: 156 });
  if (isXmas && !midnight) holly(82, -10, .65, .25);
  g.restore();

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
    ...center, size: journal ? 14 : 11, color: midnight ? (isXmas ? p.gold : p.accent) : p.dim, face: journal ? display : body,
  });
  if (showCredit) text('agy-receipt', 220, height - 15, { ...center, color: p.dim, size: 10 });
}
