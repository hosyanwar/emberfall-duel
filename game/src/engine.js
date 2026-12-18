// Pure duel engine: 3 lanes, energy curve, faction triangle, abilities. No DOM here.
import { CARDS, FACTIONS, buildDeck } from './cards.js';
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let uid = 1;
export function newDuel(seed, playerFactions, foeFactions, foeLife, playerLife) {
  const rng = mulberry32(seed);
  const mk = (factions, life) => ({
    life, maxLife: life, energy: 1, maxEnergy: 1,
    deck: buildDeck(rng, factions), hand: [], lanes: [[], [], []],
  });
  const s = { rng, turn: 1, active: 'player', winner: null, log: [],
    player: mk(playerFactions, playerLife), foe: mk(foeFactions, foeLife) };
  s.foe.maxEnergy = 0; s.foe.energy = 0; // second player ramps on their first turn, not before
  for (let i = 0; i < 4; i++) { drawCard(s, 'player'); drawCard(s, 'foe'); }
  return s;
}
export function drawCard(s, who) {
  const p = s[who];
  if (p.deck.length && p.hand.length < 8) p.hand.push(p.deck.pop());
}
export function effectivePower(s, who, unit) {
  let p = unit.power;
  if (unit.ability === 'surge' && s[who].hand.length >= 3) p += 2;
  for (const lane of s[who].lanes) for (const u of lane)
    if (u !== unit && u.ability === 'rally') p += 1;
  return p;
}
export function factionBonus(attacker, defender) {
  return FACTIONS[attacker.faction].beats === defender.faction ? 2 : 0;
}
export function playCard(s, who, handIndex, lane) {
  const p = s[who], card = CARDS[p.hand[handIndex]];
  if (!card || card.cost > p.energy || p.lanes[lane].length >= 3) return false;
  p.energy -= card.cost;
  p.hand.splice(handIndex, 1);
  const unit = { ...card, uid: uid++, hp: card.guard, sick: card.ability !== 'rush',
    wardUsed: false, reborn: false, justPlayed: true };
  p.lanes[lane].push(unit);
  if (card.ability === 'echo') drawCard(s, who);
  if (card.ability === 'leech') {
    const other = who === 'player' ? 'foe' : 'player';
    s[other].life -= 2; p.life = Math.min(p.maxLife, p.life + 2);
  }
  s.log.push(`${who} plays ${card.name} in lane ${lane + 1}`);
  checkWinner(s);
  return true;
}
function wound(s, who, unit, dmg) {
  if (unit.ability === 'ward' && !unit.wardUsed && dmg > 0) { unit.wardUsed = true; return 0; }
  unit.hp -= dmg;
  return dmg;
}
export function legalTargets(s, who, lane) {
  const other = who === 'player' ? 'foe' : 'player';
  const guards = [];
  s[other].lanes.forEach((l, li) => l.forEach(u => { if (u.ability === 'guard') guards.push({ lane: li, uid: u.uid }); }));
  if (guards.length) return guards;
  return s[other].lanes[lane].map(u => ({ lane, uid: u.uid }));
}
export function attack(s, who, lane, unitUid, target) {
  const other = who === 'player' ? 'foe' : 'player';
  const unit = s[who].lanes[lane].find(u => u.uid === unitUid);
  if (!unit || unit.sick || unit.attacked) return false;
  const pow = effectivePower(s, who, unit);
  unit.attacked = true;
  if (target === 'hero') {
    if (legalTargets(s, who, lane).length) return false;
    s[other].life -= pow;
    if (unit.ability === 'drain') s[who].life = Math.min(s[who].maxLife, s[who].life + pow);
    s.log.push(`${unit.name} hits hero for ${pow}`);
  } else {
    const def = s[other].lanes[target.lane].find(u => u.uid === target.uid);
    if (!def) return false;
    const bonus = factionBonus(unit, def);
    const dealt = wound(s, other, def, pow + bonus);
    if (unit.ability === 'venom' && dealt > 0) def.hp = Math.min(def.hp, 0);
    if (unit.ability === 'drain') s[who].life = Math.min(s[who].maxLife, s[who].life + dealt);
    if (unit.ability === 'pierce' && def.hp < 0) s[other].life += def.hp;
    const back = effectivePower(s, other, def) + factionBonus(def, unit);
    wound(s, who, unit, back);
    if (def.ability === 'thorns') wound(s, who, unit, 2);
    s.log.push(`${unit.name} strikes ${def.name} for ${pow + bonus}`);
  }
  cleanup(s);
  checkWinner(s);
  return true;
}
function cleanup(s) {
  for (const who of ['player', 'foe']) {
    s[who].lanes = s[who].lanes.map(lane => lane.filter(u => {
      if (u.hp > 0) return true;
      if (u.ability === 'rebirth' && !u.reborn) { u.reborn = true; u.hp = 1; u.sick = true; return true; }
      s.log.push(`${u.name} falls`);
      return false;
    }));
  }
}
function checkWinner(s) {
  if (s.foe.life <= 0) s.winner = 'player';
  else if (s.player.life <= 0) s.winner = 'foe';
}
export function endTurn(s) {
  const next = s.active === 'player' ? 'foe' : 'player';
  s.active = next;
  if (next === 'player') s.turn++;
  const p = s[next];
  p.maxEnergy = Math.min(10, p.maxEnergy + 1);
  p.energy = p.maxEnergy;
  drawCard(s, next);
  for (const lane of p.lanes) for (const u of lane) { u.sick = false; u.attacked = false; u.justPlayed = false; }
}
