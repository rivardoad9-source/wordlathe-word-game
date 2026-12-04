// The shop's progression on screen: the rank badge, the eight-workshop ladder on the bench, and the
// workshop map (each workshop's fifteen orders). Pure HTML strings, like view.js.
import { WORKSHOPS, LEVELS } from './workshops.js';
import { WORKSHOP_STARS, isUnlocked, totalStars, workshopOpen, workshopTally } from './progress.js';
import { RANKS, rankFor, nextRank } from './ranks.js';
import { TOOLS } from './tools.js';
import { ICONS, starRow } from './icons.js';

const up = (w) => (w ?? '').toUpperCase();
const pad = (n) => String(n).padStart(2, '0');

/** Rank name, its rung on the ladder of ten, and a bar to the next rank. */
export function rankBadge(progress) {
  const stars = totalStars(progress);
  const r = rankFor(stars);
  const n = nextRank(stars);
  const from = r.stars;
  const to = n ? n.rank.stars : from;
  const pct = n ? Math.round(((stars - from) / (to - from)) * 100) : 100;
  return `<div class="rank"><div class="rank-top"><span class="rung">${r.level}/${RANKS.length}</span><b>${r.name}</b></div>
    <div class="meter"><span style="width:${pct}%"></span></div>
    <div class="rank-next"><span class="tot">${stars} / ${LEVELS.length * 3} ★</span> · ${n ? `${n.need} ★ to <b>${n.rank.name}</b>` : 'top of the ladder'}</div></div>`;
}

/** One workshop's line: number, name, orders done out of 15 as a bar, or the stars that open it. */
function workshopLine(progress, wi, current, act = '') {
  const w = WORKSHOPS[wi];
  const open = workshopOpen(progress, wi);
  const t = workshopTally(progress, wi);
  const cls = wi === current ? 'cur' : open ? '' : 'shut';
  const right = open ? `<span class="cnt">${t.done}/15</span>` : `<span class="cnt lock">${WORKSHOP_STARS[wi]}★</span>`;
  const bar = `<span class="pips">${Array.from({ length: 15 }, (_, k) => `<i class="${(progress.stars[wi * 15 + k] ?? 0) > 0 ? 'on' : ''}"></i>`).join('')}</span>`;
  const tag = act ? 'button' : 'div';
  return `<${tag} class="wline ${cls}" ${act ? `data-act="${act}" data-at="${wi}" ${open ? '' : 'disabled'}` : ''}><span class="wn">${wi + 1}</span><span class="wt"><b>${w.name}</b>${bar}</span>${right}</${tag}>`;
}

/** The bench's right-hand panel: rank, then the eight workshops with the open one marked. */
export function shopPanel(progress, current) {
  return `<aside class="panel shop"><h3>THE SHOP · 120 ORDERS</h3>${rankBadge(progress)}
    <div class="wlist">${WORKSHOPS.map((_, wi) => workshopLine(progress, wi, current)).join('')}</div>
    <p class="twist-line">No typing. Tools only: every stop must be a real word.</p></aside>`;
}

/** The map: the eight workshops on the left, the chosen workshop's fifteen orders on the right. */
export function renderMapBody(progress, wi, currentIndex) {
  const w = WORKSHOPS[wi];
  const tools = w.tools.map((k) => `<span class="tl ${k === w.newTool ? 'new' : ''}">${ICONS[k]}${TOOLS[k].name}</span>`).join('');
  const cells = w.orders.map((lv, k) => {
    const i = wi * 15 + k;
    const open = isUnlocked(progress, i);
    const stars = progress.stars[i] ?? 0;
    const cls = !open ? 'locked' : stars > 0 ? 'done' : i === currentIndex ? 'next' : '';
    const words = open ? `${up(lv.start)} → ${up(lv.target)}` : 'LOCKED';
    return `<button class="order-btn ${cls}" data-act="order" data-at="${i}" ${open ? '' : 'disabled'}><span class="n">ORDER ${pad(k + 1)} · PAR ${lv.par}</span><span class="ww">${words}</span>${starRow(stars)}</button>`;
  }).join('');
  return `<div class="mapwrap"><div class="wcol"><h2>8 WORKSHOPS · 120 ORDERS</h2>${rankBadge(progress)}${WORKSHOPS.map((_, k) => workshopLine(progress, k, wi, 'workshop')).join('')}</div>
    <div class="wdetail"><div class="whead"><span class="wbig">${wi + 1}</span><div><h1>${w.name}</h1><p>${w.blurb}</p></div></div>
    <div class="tools">${tools}</div><div class="map-grid">${cells}</div></div></div>`;
}
