// DOM rendering: title, ladder, draft, duel table, win/loss overlays.
import { CARDS, FACTIONS, ABILITIES, RARITY_COLOR } from './cards.js';
import { OPPONENTS, MODES } from './campaign.js';
import { effectivePower } from './engine.js';
const $ = (tag, cls, html) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (html !== undefined) el.innerHTML = html;
  return el;
};
export function embers(root) {
  const wrap = $('div', 'embers');
  for (let i = 0; i < 36; i++) {
    const s = document.createElement('i');
    const size = 2 + Math.random() * 4;
    s.style.cssText = `left:${Math.random() * 1280}px;width:${size}px;height:${size}px;` +
      `animation-duration:${7 + Math.random() * 9}s;animation-delay:-${Math.random() * 12}s`;
    wrap.appendChild(s);
  }
  root.appendChild(wrap);
}
export function cardEl(card, opts = {}) {
  const f = FACTIONS[card.faction];
  const el = $('div', 'card' + (opts.unit ? ' unit' : '') + (opts.cls ? ' ' + opts.cls : ''));
  el.style.background = `linear-gradient(180deg, ${f.dark}, #140826)`;
  el.style.borderColor = RARITY_COLOR[card.rarity];
  const hp = opts.hp !== undefined ? opts.hp : card.guard;
  const pow = opts.pow !== undefined ? opts.pow : card.power;
  el.innerHTML =
    `<div class="cost">${card.cost}</div>` +
    `<div class="art" style="background:radial-gradient(circle at 50% 35%, ${f.color}, ${f.dark})">${f.glyph}</div>` +
    `<div class="cname">${card.name}</div>` +
    `<div class="ability">${card.ability !== 'none' ? `<b>${ABILITIES[card.ability].name}</b> — ${ABILITIES[card.ability].text}` : f.name}</div>` +
    `<div class="stats"><span class="stat pow">⚔ ${pow}</span>` +
    `<span class="stat hp${hp < card.guard ? ' hurt' : ''}">♥ ${hp}</span></div>`;
  if (opts.onClick) el.addEventListener('click', opts.onClick);
  return el;
}
export function renderTitle(root, onMode) {
  root.innerHTML = '';
  embers(root);
  const scr = $('div', 'title-screen');
  scr.appendChild($('div', 'game-logo', 'EMBERFALL'));
  scr.appendChild($('div', 'game-sub', 'D U E L'));
  scr.appendChild($('div', 'game-tag', 'A three-lane elemental card battler — outplay the Ashen Court'));
  const strip = $('div', 'faction-strip');
  for (const [key, f] of Object.entries(FACTIONS))
    strip.appendChild($('span', '', `<b style="color:${f.color}">${f.glyph} ${f.name.toUpperCase()}</b>` +
      (f.beats ? ` <span style="color:#a68fd0">beats ${FACTIONS[f.beats].name}</span>` : ' <span style="color:#a68fd0">beats none, fears none</span>')));
  scr.appendChild(strip);
  const row = $('div', 'mode-row');
  for (const m of MODES) {
    const c = $('div', 'mode-card', `<h3>${m.name}</h3><p>${m.desc}</p>`);
    c.addEventListener('click', () => onMode(m.id));
    row.appendChild(c);
  }
  scr.appendChild(row);
  scr.appendChild($('div', 'title-foot',
    '48 cards · 4 factions · 12 abilities · 8 courtiers &nbsp;|&nbsp; Click a card, click a lane. ' +
    'Ready units glow green — click one, then its target. Keys 1–8 pick a card, Space ends turn.'));
  root.appendChild(scr);
}
export function renderLadder(root, beaten, onFight, onBack) {
  root.innerHTML = '';
  embers(root);
  const scr = $('div', 'title-screen');
  scr.style.paddingTop = '46px';
  scr.appendChild($('div', 'game-logo', 'THE ASHEN COURT'));
  scr.style.querySelector('.game-logo').style.fontSize = '58px';
  scr.appendChild($('div', 'game-tag', beaten >= 8
    ? 'The Last Light is yours. The court kneels.'
    : `Next duel: ${OPPONENTS[beaten].name}, ${OPPONENTS[beaten].title} — “${OPPONENTS[beaten].taunt}”`));
  const ladder = $('div', 'ladder');
  OPPONENTS.forEach((o, i) => {
    ladder.appendChild($('div', 'rung' + (i < beaten ? ' beaten' : i === beaten ? ' next' : ''),
      `<div class="rface" style="color:${o.color}">${i < beaten ? '✓' : '♟'}</div>` +
      `<div class="rname">${o.name}</div><div class="rlife">♥ ${o.life}</div>`));
  });
  scr.appendChild(ladder);
  const row = $('div', 'controls');
  if (beaten < 8) {
    const fight = $('button', 'btn', `⚔ FIGHT ${OPPONENTS[beaten].name.toUpperCase()}`);
    fight.addEventListener('click', onFight);
    row.appendChild(fight);
  }
  const back = $('button', 'btn', '← TITLE');
  back.addEventListener('click', onBack);
  row.appendChild(back);
  scr.appendChild(row);
  root.appendChild(scr);
}
export function renderDraft(root, picked, onPick, onStart) {
  root.innerHTML = '';
  embers(root);
  const scr = $('div', 'title-screen');
  scr.style.paddingTop = '60px';
  scr.appendChild($('div', 'game-logo', 'CHOOSE YOUR COURT'));
  scr.style.querySelector('.game-logo').style.fontSize = '56px';
  scr.appendChild($('div', 'game-tag', 'Pick 2 factions for your 24-card deck. Triangle: Ember beats Thorn, Thorn beats Tide, Tide beats Ember (+2 damage).'));
  const desc = { ember: 'Rush and pierce. Fast, fragile, furious.', tide: 'Guards, drains and card draw. The long game.',
    thorn: 'Thorns and venom. Every attack costs them.', void: 'Leeches and wards. Outside the triangle.' };
  const row = $('div', 'draft-row');
  for (const [key, f] of Object.entries(FACTIONS)) {
    const c = $('div', 'draft-card' + (picked.includes(key) ? ' picked' : ''),
      `<div class="glyph" style="color:${f.color}">${f.glyph}</div><h3 style="color:${f.color}">${f.name.toUpperCase()}</h3><p>${desc[key]}</p>`);
    c.style.borderColor = f.color;
    c.addEventListener('click', () => onPick(key));
    row.appendChild(c);
  }
  scr.appendChild(row);
  const start = $('button', 'btn', picked.length === 2 ? '⚔ BEGIN THE CLIMB' : `PICK ${2 - picked.length} MORE`);
  start.disabled = picked.length !== 2;
  start.addEventListener('click', onStart);
  scr.appendChild(start);
  root.appendChild(scr);
}
export function renderDuel(root, view) {
  const { s, foe, ui, handlers } = view;
  root.innerHTML = '';
  embers(root);
  const duel = $('div', 'duel');
  // foe bar
  const foeBar = $('div', 'hero-bar');
  foeBar.appendChild($('div', 'hero-face', '♟'));
  foeBar.lastChild.style.color = foe.color;
  foeBar.appendChild($('div', '', `<div class="hero-name">${foe.name}</div><div class="hero-title">${foe.title} · deck ${s.foe.deck.length}</div>`));
  foeBar.appendChild($('div', 'energy', `◆ ${s.foe.energy}/${s.foe.maxEnergy}`));
  const foeLife = $('div', 'life-orb', `♥ ${s.foe.life}`);
  if (ui.targeting && !ui.targets.length) {
    foeLife.style.boxShadow = '0 0 24px #ff5c7a';
    foeLife.style.cursor = 'pointer';
    foeLife.addEventListener('click', () => handlers.onHeroTarget());
  }
  foeBar.appendChild(foeLife);
  duel.appendChild(foeBar);
  const foeHand = $('div', 'foe-hand');
  for (let i = 0; i < s.foe.hand.length; i++) foeHand.appendChild($('div', 'card-back', '✦'));
  duel.appendChild(foeHand);
  // lanes
  const lanes = $('div', 'lanes');
  const laneNames = ['WEST LANE', 'CENTER LANE', 'EAST LANE'];
  for (let li = 0; li < 3; li++) {
    const lane = $('div', 'lane' + (ui.selectedCard !== null && s.player.lanes[li].length < 3 ? ' drop-ok' : ''));
    lane.appendChild($('div', 'lane-label', laneNames[li]));
    const top = $('div', 'lane-half');
    for (const u of s.foe.lanes[li]) {
      const isTarget = ui.targets.some(t => t.lane === li && t.uid === u.uid);
      top.appendChild(cardEl(u, { unit: true, hp: u.hp, pow: effectivePower(s, 'foe', u),
        cls: isTarget ? 'targetable' : '',
        onClick: isTarget ? () => handlers.onUnitTarget(li, u.uid) : null }));
    }
    lane.appendChild(top);
    lane.appendChild($('div', 'lane-mid'));
    const bottom = $('div', 'lane-half');
    for (const u of s.player.lanes[li]) {
      const ready = !u.sick && !u.attacked && s.active === 'player' && !s.winner;
      bottom.appendChild(cardEl(u, { unit: true, hp: u.hp, pow: effectivePower(s, 'player', u),
        cls: (ready ? 'ready' : 'sick') + (ui.selectedUnit === u.uid ? ' selected' : ''),
        onClick: ready ? () => handlers.onSelectUnit(li, u.uid) : null }));
    }
    lane.appendChild(bottom);
    lane.addEventListener('click', e => { if (e.target === lane || e.target.classList.contains('lane-half')) handlers.onLane(li); });
    lanes.appendChild(lane);
  }
  duel.appendChild(lanes);
  duel.appendChild($('div', 'log-line', s.log[s.log.length - 1] || ''));
  // player bar
  const bar = $('div', 'hero-bar');
  bar.appendChild($('div', 'hero-face', '♜'));
  bar.lastChild.style.color = '#ffc93c';
  bar.appendChild($('div', '', `<div class="hero-name">You — ${view.playerLabel}</div><div class="hero-title">deck ${s.player.deck.length} · turn ${s.turn}</div>`));
  bar.appendChild($('div', 'energy', `◆ ${s.player.energy}/${s.player.maxEnergy} energy`));
  bar.appendChild($('div', 'life-orb', `♥ ${s.player.life}`));
  duel.appendChild(bar);
  // hand
  const hand = $('div', 'hand');
  s.player.hand.forEach((id, hi) => {
    const c = CARDS[id];
    hand.appendChild(cardEl(c, {
      cls: (ui.selectedCard === hi ? 'selected' : '') + (c.cost > s.player.energy ? ' unaffordable' : ''),
      onClick: () => handlers.onSelectCard(hi),
    }));
  });
  duel.appendChild(hand);
  const controls = $('div', 'controls');
  controls.appendChild($('div', 'turn-banner', ui.banner));
  const end = $('button', 'btn', 'END TURN ▸');
  end.disabled = s.active !== 'player' || !!s.winner || ui.busy;
  end.addEventListener('click', handlers.onEndTurn);
  controls.appendChild(end);
  const quit = $('button', 'btn', 'CONCEDE');
  quit.addEventListener('click', handlers.onConcede);
  controls.appendChild(quit);
  duel.appendChild(controls);
  root.appendChild(duel);
  if (s.winner) root.appendChild(endOverlay(view));
}
function endOverlay(view) {
  const { s, foe, score, handlers } = view;
  const won = s.winner === 'player';
  const ov = $('div', 'overlay');
  ov.appendChild($('h1', won ? 'win' : 'lose', won ? '★ VICTORY ★' : 'DEFEAT'));
  ov.appendChild($('p', '', won
    ? `${foe.name} kneels. The ember you carry burns a little brighter.`
    : `${foe.name} keeps the last light tonight. Shuffle up and climb again.`));
  ov.appendChild($('div', 'score-strip',
    `<span>Turns: ${s.turn}</span><span>Your life: ♥ ${Math.max(0, s.player.life)}</span>` +
    `<span>${foe.name}: ♥ ${Math.max(0, s.foe.life)}</span><span>Score: ${score}</span>`));
  const row = $('div', 'controls');
  const next = $('button', 'btn', view.nextLabel);
  next.addEventListener('click', handlers.onNext);
  row.appendChild(next);
  const title = $('button', 'btn', 'TITLE');
  title.addEventListener('click', handlers.onTitle);
  row.appendChild(title);
  ov.appendChild(row);
  return ov;
}
