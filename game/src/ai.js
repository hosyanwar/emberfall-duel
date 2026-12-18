// Opponent brain: plays its hand by value, attacks with lethal/trade/face logic.
import { CARDS } from './cards.js';
import { playCard, attack, legalTargets, effectivePower, factionBonus } from './engine.js';
export function aiTakeTurn(s, skill) {
  const moves = [];
  // Play cards: highest cost first, prefer lanes where faction triangle favors us.
  let guard = 0;
  while (guard++ < 8) {
    const foe = s.foe;
    let best = null;
    foe.hand.forEach((id, hi) => {
      const c = CARDS[id];
      if (c.cost > foe.energy) return;
      for (let lane = 0; lane < 3; lane++) {
        if (foe.lanes[lane].length >= 3) continue;
        let score = c.cost * 2 + c.power + c.guard;
        for (const u of s.player.lanes[lane]) if (factionBonus(c, u)) score += 3;
        if (c.ability === 'guard' && s.player.lanes[lane].length) score += 2;
        if (skill < 0.5) score += s.rng() * 6;
        if (!best || score > best.score) best = { hi, lane, score };
      }
    });
    if (!best) break;
    if (playCard(s, 'foe', best.hi, best.lane)) moves.push({ type: 'play', lane: best.lane });
    else break;
    if (s.winner) return moves;
  }
  // Attack with every ready unit.
  for (let lane = 0; lane < 3; lane++) {
    for (const unit of [...s.foe.lanes[lane]]) {
      if (s.winner) return moves;
      if (unit.sick || unit.attacked) continue;
      const pow = effectivePower(s, 'foe', unit);
      const targets = legalTargets(s, 'foe', lane);
      if (!targets.length) {
        if (attack(s, 'foe', lane, unit.uid, 'hero')) moves.push({ type: 'face', lane });
        continue;
      }
      // Pick: killable highest-value target, else face if allowed, else biggest threat.
      let chosen = null, chosenScore = -1;
      for (const t of targets) {
        const def = s.player.lanes[t.lane].find(u => u.uid === t.uid);
        if (!def) continue;
        const dmg = pow + factionBonus(unit, def);
        let score = effectivePower(s, 'player', def);
        if (dmg >= def.hp) score += 10 + def.cost;
        if (def.ability === 'guard') score += 4;
        if (skill < 0.5) score += s.rng() * 8;
        if (score > chosenScore) { chosenScore = score; chosen = t; }
      }
      if (chosen && attack(s, 'foe', lane, unit.uid, chosen)) moves.push({ type: 'attack', lane });
    }
  }
  return moves;
}
