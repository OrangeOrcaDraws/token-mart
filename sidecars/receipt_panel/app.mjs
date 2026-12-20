import { tips, labels } from './checkout.mjs';
import { drawCard, ownerName, receiptText, receiptView } from './card.mjs';
import { common } from './copy.mjs';

const byId = (id) => document.getElementById(id);
const canvas = byId('receipt');
const options = {
  theme: 'konbini', range: 'today', lang: 'en', character: true, hide: true,
  tip: '', ownerName: '', showCredit: false, covered: false,
};
const nameKey = 'agy-receipt.ownerName';
try {
  options.ownerName = ownerName(localStorage.getItem(nameKey) ?? '');
} catch {
  // Embedded hosts can disable storage. The name still works for this session.
}
byId('owner').value = options.ownerName;

let receipt = null;
let previousRequest;
let toastTimer;
let fetchState = 'loading';
const avatar = new Image();
avatar.src = new URL('./assets/gemini-chibi.png', import.meta.url);
let avatarState = 'loading';
avatar.decode().then(() => {
  avatarState = 'ready';
  render();
}, () => {
  avatarState = 'error';
  render();
});

function render() {
  const ui = common[options.lang];
  document.documentElement.dataset.theme = options.theme;
  document.documentElement.lang = options.lang === 'zh' ? 'zh-Hans' : options.lang;
  document.title = ui.appName;
  byId('owner').placeholder = ui.ownerPlaceholder;
  byId('owner').title = ui.ownerHint;
  byId('owner').setAttribute('aria-label', ui.ownerLabel);
  for (const [id, label] of [['themes', ui.theme], ['ranges', ui.range], ['languages', ui.language]]) {
    byId(id).setAttribute('aria-label', label);
  }
  for (const [id, value, label, accessible = label] of [
    ['character', options.character, ui.character, ui.showCharacter],
    ['privacy', options.hide, ui.privacy],
    ['credit', options.showCredit, ui.creditButton, ui.watermark],
    ['covered', options.covered, ui.covered],
  ]) {
    byId(id).textContent = label;
    byId(id).setAttribute('aria-pressed', value);
    byId(id).setAttribute('aria-label', accessible);
  }
  for (const button of document.querySelectorAll('#languages button')) {
    button.setAttribute('aria-pressed', button.dataset.lang === options.lang);
  }
  for (const button of document.querySelectorAll('#themes button')) {
    button.setAttribute('aria-pressed', button.dataset.theme === options.theme);
    button.textContent = ui.themes[button.dataset.theme];
  }
  for (const button of document.querySelectorAll('#ranges button')) {
    button.setAttribute('aria-pressed', button.dataset.range === options.range);
    button.textContent = ui.rangeButtons[button.dataset.range];
  }
  const l = labels[options.lang];
  byId('yearLabel').textContent = l.year;
  byId('tipLabel').textContent = l.tip;
  byId('help').firstElementChild.textContent = { 'zh-Hant':'小費和估價說明',ko:'팁과 추정액 안내',es:'Propinas y estimaciones','pt-BR':'Gorjetas e estimativas',en:'About tips and estimates', zh:'小费和估价说明', ja:'チップと概算について' }[options.lang];
  byId('help').lastElementChild.textContent = l.note;
  byId('tip').replaceChildren(...tips.map((key,i) => new Option(l.choices[i], key, false, key === options.tip)));
  if (receipt) {
    byId('year').replaceChildren(new Option('—', '', false, !receipt.annual),
      new Option(l.ytd, 'ytd', false, options.range === 'ytd'),
      ...receipt.years.map(year => new Option(year, year, false, String(year) === options.range)));
    byId('year').options[0].disabled = true;
  }
  byId('year').disabled = !receipt;
  byId('covered').disabled = !receipt?.totalTokens;
  const ready = Boolean(receipt) && (!options.character || avatarState !== 'loading');
  for (const id of ['save', 'copy', 'refresh']) byId(id).textContent = ui[id];
  byId('save').disabled = byId('copy').disabled = !ready;
  byId('summary').firstElementChild.textContent = ui.summary;
  byId('summary').hidden = canvas.hidden = !ready;

  const status = byId('status');
  const message = fetchState !== 'ready' ? ui[fetchState]
    : receipt.diagnostics.errors ? ui.partial : !receipt.diagnostics.files ? ui.none
      : options.character && avatarState === 'error' ? ui.avatarFailed : '';
  status.textContent = message;
  status.hidden = !message;
  const projects = byId('projects');
  projects.hidden = options.hide || !receipt;
  projects.textContent = !options.hide && receipt?.projects?.length
    ? `${ui.projects} · ${receipt.projects.join(' · ')}` : ui.noProjects;
  if (!ready) return;

  const view = receiptView(receipt, options);
  drawCard(canvas, receipt, options, avatarState === 'ready' ? avatar : null, view);
  const header = [view.t.title, view.owner, view.range, view.total, view.t.tokens].filter(Boolean).join(' · ');
  canvas.setAttribute('aria-label', header);
  const lines = receiptText(receipt, options, view);
  byId('transcript').replaceChildren(...lines.map((line) => {
    const item = document.createElement('p');
    item.textContent = line;
    return item;
  }));
}

async function fetchReceipt() {
  options.covered = false;
  previousRequest?.abort();
  const request = new AbortController();
  previousRequest = request;
  receipt = null;
  fetchState = 'loading';
  render();
  const url = new URL('./api/receipt', import.meta.url);
  url.searchParams.set('range', options.range);
  if (!options.hide) url.searchParams.set('showProjects', '1');
  try {
    const response = await fetch(url, { signal: request.signal, cache: 'no-store' });
    if (!response.ok) throw new Error('Receipt request failed');
    const data = await response.json();
    if (request.signal.aborted) return;
    receipt = data;
    fetchState = 'ready';
  } catch {
    if (request.signal.aborted) return;
    fetchState = 'loadFailed';
  }
  render();
}

function toast(key) {
  const element = byId('toast');
  element.textContent = common[options.lang][key];
  element.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { element.hidden = true; }, 2800);
}

function png() {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('PNG unavailable')), 'image/png');
  });
}

byId('save').addEventListener('click', async () => {
  const filename = `agy-receipt-${options.theme}-${options.range}-${options.lang}.png`;
  try {
    const url = URL.createObjectURL(await png());
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    toast('saved');
  } catch {
    toast('saveFailed');
  }
});

byId('copy').addEventListener('click', async () => {
  try {
    if (!navigator.clipboard?.write || !globalThis.ClipboardItem) throw new Error('Clipboard unavailable');
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': png() })]);
    toast('copied');
  } catch {
    toast('copyFailed');
  }
});

for (const button of document.querySelectorAll('#themes button')) {
  button.addEventListener('click', () => { options.theme = button.dataset.theme; render(); });
}
for (const button of document.querySelectorAll('#ranges button')) {
  button.addEventListener('click', () => { options.range = button.dataset.range; options.covered = false; fetchReceipt(); });
}
for (const button of document.querySelectorAll('#languages button')) {
  button.addEventListener('click', () => {
    options.lang = button.dataset.lang;
    byId('toast').hidden = true;
    render();
  });
}
byId('tip').addEventListener('change', event => { options.tip = event.target.value; render(); });
byId('year').addEventListener('change', event => { options.range = event.target.value; fetchReceipt(); });
byId('owner').addEventListener('input', (event) => {
  options.ownerName = ownerName(event.target.value);
  try { localStorage.setItem(nameKey, options.ownerName); } catch {
    // Keep editing available when storage is disabled.
  }
  render();
});
byId('character').addEventListener('click', () => { options.character = !options.character; render(); });
byId('privacy').addEventListener('click', () => { options.hide = !options.hide; fetchReceipt(); });
byId('credit').addEventListener('click', () => { options.showCredit = !options.showCredit; render(); });
byId('covered').addEventListener('click', () => { options.covered = !options.covered; render(); });
byId('refresh').addEventListener('click', () => { options.covered = false; fetchReceipt(); });
fetchReceipt();
