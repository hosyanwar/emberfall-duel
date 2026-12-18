// EMBERFALL DUEL — game state, modes, input, screenshot staging.
import { newDuel, playCard, attack, legalTargets, endTurn } from './engine.js';
import { aiTakeTurn } from './ai.js';
import { OPPONENTS } from './campaign.js';
import { renderTitle, renderLadder, renderDraft, renderDuel } from './render.js';
import { sfx } from './audio.js';
const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
const G = {
  mode: 'campaign', beaten: 0, endlessWins: 0, playerFactions: ['ember', 'tide'],
  foeIndex: 0, s: null, ui: null, score: 0,
};
function freshUi(banner) {
  return { selectedCard: null, selectedUnit: null, selectedLane: null,
    targeting: false, targets: [], banner, busy: false };
}
function foe() { return OPPONENTS[G.foeIndex]; }
function playerLabel() {
  return G.playerFactions.map(f => f[0].toUpperCase() + f.slice(1)).join(' + ');
}
function showTitle() { renderTitle(root, startMode); }
function startMode(mode) {
  sfx.click();
  G.mode = mode;
  if (mode === 'draft') { G.picked = []; showDraft(); return; }
  if (mode === 'quick') {
    G.foeIndex = Math.floor(Math.random() * OPPONENTS.length);
    startDuel(); return;
  }
  if (mode === 'endless') { G.endlessWins = 0; G.foeIndex = 0; startDuel(); return; }
  G.beaten = 0;
  renderLadder(root, G.beaten, () => { G.foeIndex = G.beaten; startDuel(); }, showTitle);
}
function showDraft() {
  renderDraft(root, G.picked, key => {
    sfx.click();
    const i = G.picked.indexOf(key);
    if (i >= 0) G.picked.splice(i, 1);
    else if (G.picked.length < 2) G.picked.push(key);
    showDraft();
  }, () => {
    G.playerFactions = [...G.picked];
    G.mode = 'campaign'; G.beaten = 0;
    renderLadder(root, G.beaten, () => { G.foeIndex = G.beaten; startDuel(); }, showTitle);
  });
}
function startDuel(seed) {
  const o = foe();
  const lifeBonus = G.mode === 'endless' ? G.endlessWins * 3 : 0;
  G.s = newDuel(seed ?? (Date.now() % 100000000), G.playerFactions, o.factions, o.life + lifeBonus, 24);
  G.ui = freshUi(`Your turn — play cards, then strike. ${o.name}: “${o.taunt}”`);
  sfx.flip();
  draw();
}
function computeScore() {
  const s = G.s;
  return Math.max(0, (s.winner === 'player' ? 1000 : 0) + s.player.life * 25 - s.turn * 10 +
    (G.mode === 'endless' ? G.endlessWins * 500 : G.beaten * 250));
}
function nextLabel() {
  if (G.s.winner !== 'player') return '↻ REMATCH';
  if (G.mode === 'quick') return '↻ NEW DUEL';
  if (G.mode === 'endless') return '▸ NEXT COURT';
  return G.beaten >= 8 ? '★ COURT CLEARED' : '▸ NEXT DUEL';
}
function draw() {
  renderDuel(root, {
    s: G.s, foe: foe(), ui: G.ui, playerLabel: playerLabel(),
    score: computeScore(), nextLabel: nextLabel(),
    handlers: {
      onSelectCard(hi) {
        if (G.s.active !== 'player' || G.ui.busy) return;
        G.ui.selectedCard = G.ui.selectedCard === hi ? null : hi;
        G.ui.selectedUnit = null; G.ui.targeting = false; G.ui.targets = [];
        G.ui.banner = G.ui.selectedCard === null ? 'Your turn.' : 'Now click a lane to deploy.';
        sfx.click(); draw();
      },
      onLane(li) {
        if (G.ui.selectedCard === null || G.ui.busy) return;
        if (playCard(G.s, 'player', G.ui.selectedCard, li)) {
          sfx.play();
          G.ui.selectedCard = null;
          G.ui.banner = 'Deployed. Strike with a green-glowing unit, or end turn.';
        } else { sfx.hurt(); G.ui.banner = 'Cannot play there — energy or lane full.'; }
        afterAction();
      },
      onSelectUnit(li, uid) {
        if (G.ui.busy) return;
        G.ui.selectedUnit = uid; G.ui.selectedLane = li; G.ui.selectedCard = null;
        G.ui.targeting = true;
        G.ui.targets = legalTargets(G.s, 'player', li);
        G.ui.banner = G.ui.targets.length
          ? 'Choose a target — guards must fall first.'
          : 'Lane is open — click the enemy life orb to strike the hero!';
        sfx.click(); draw();
      },
      onUnitTarget(li, uid) {
        if (attack(G.s, 'player', G.ui.selectedLane, G.ui.selectedUnit, { lane: li, uid })) {
          sfx.strike();
          G.ui.banner = 'Strike lands. Keep pressing or end turn.';
        }
        clearSelection(); afterAction();
      },
      onHeroTarget() {
        if (attack(G.s, 'player', G.ui.selectedLane, G.ui.selectedUnit, 'hero')) {
          sfx.strike(); G.ui.banner = 'Direct hit on the hero!';
        }
        clearSelection(); afterAction();
      },
      onEndTurn() {
        if (G.ui.busy) return;
        clearSelection();
        endTurn(G.s);
        G.ui.busy = true;
        G.ui.banner = `${foe().name} is thinking…`;
        draw();
        setTimeout(() => {
          aiTakeTurn(G.s, foe().skill);
          sfx.strike();
          if (!G.s.winner) {
            endTurn(G.s);
            G.ui.banner = `Turn ${G.s.turn} — energy refreshed, card drawn. Your move.`;
            sfx.draw();
          }
          G.ui.busy = false;
          afterAction();
        }, 650);
      },
      onConcede() { G.s.winner = 'foe'; sfx.lose(); draw(); },
      onNext() {
        sfx.click();
        if (G.s.winner === 'player') {
          if (G.mode === 'campaign') {
            G.beaten = Math.max(G.beaten, G.foeIndex + 1);
            if (G.beaten >= 8) { renderLadder(root, G.beaten, () => {}, showTitle); return; }
            renderLadder(root, G.beaten, () => { G.foeIndex = G.beaten; startDuel(); }, showTitle);
            return;
          }
          if (G.mode === 'endless') {
            G.endlessWins++;
            G.foeIndex = Math.min(OPPONENTS.length - 1, G.endlessWins);
            startDuel(); return;
          }
          G.foeIndex = Math.floor(Math.random() * OPPONENTS.length);
          startDuel(); return;
        }
        startDuel();
      },
      onTitle: showTitle,
    },
  });
}
function clearSelection() {
  G.ui.selectedCard = null; G.ui.selectedUnit = null;
  G.ui.targeting = false; G.ui.targets = [];
}
function afterAction() {
  if (G.s.winner === 'player') sfx.win();
  else if (G.s.winner === 'foe') sfx.lose();
  draw();
}
document.addEventListener('keydown', e => {
  if (!G.s || G.s.winner) return;
  if (e.code === 'Space') { e.preventDefault(); document.querySelector('.controls .btn')?.click(); }
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= G.s.player.hand.length) {
    G.ui.selectedCard = n - 1; G.ui.banner = 'Now click a lane to deploy.'; draw();
  }
  if (e.key === 'Escape') { clearSelection(); draw(); }
});
// Screenshot staging: ?shot=title|duel|win|lose&seed=N renders a rich fixed scene.
function stageShot(kind, seed) {
  if (kind === 'title') { showTitle(); return; }
  G.mode = 'campaign'; G.beaten = 5; G.foeIndex = 6;
  startDuel(seed);
  const s = G.s;
  // Play a few real turns through the engine so the table is genuinely mid-duel.
  for (let t = 0; t < 4 && !s.winner; t++) {
    let guard = 0;
    while (guard++ < 6) {
      const hi = s.player.hand.findIndex(id => true);
      const affordable = s.player.hand.map((id, i) => i)
        .filter(i => s.player.energy >= 0);
      let played = false;
      const laneOrder = [0, 1, 2].sort((a, b) =>
        s.player.lanes[a].length - s.player.lanes[b].length);
      for (const i of affordable) {
        for (const lane of laneOrder) {
          if (playCard(s, 'player', i, lane)) { played = true; break; }
        }
        if (played) break;
      }
      if (!played) break;
    }
    for (let lane = 0; lane < 3; lane++)
      for (const u of [...s.player.lanes[lane]]) {
        if (u.sick || u.attacked) continue;
        const targets = legalTargets(s, 'player', lane);
        if (targets.length) attack(s, 'player', lane, u.uid, targets[0]);
        else attack(s, 'player', lane, u.uid, 'hero');
      }
    if (s.winner) break;
    endTurn(s);
    aiTakeTurn(s, 0.85);
    if (s.winner) break;
    endTurn(s);
  }
  if (kind === 'win') { s.foe.life = 0; s.winner = 'player'; G.beaten = 7; }
  if (kind === 'lose') { s.player.life = 0; s.winner = 'foe'; }
  G.ui = freshUi(kind === 'duel'
    ? 'Your Pearl Cleric can strike — choose a target. Guards must fall first.'
    : 'The duel is decided.');
  if (kind === 'duel') {
    const ready = s.player.lanes.flatMap((l, li) => l.map(u => ({ li, u })))
      .find(x => !x.u.sick && !x.u.attacked);
    if (ready) {
      G.ui.selectedUnit = ready.u.uid; G.ui.selectedLane = ready.li;
      G.ui.targeting = true;
      G.ui.targets = legalTargets(s, 'player', ready.li);
    }
  }
  draw();
}
const shot = params.get('shot');
if (shot) stageShot(shot, parseInt(params.get('seed') || '7', 10));
else showTitle();
