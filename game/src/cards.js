// Card pool: 4 factions, 12 cards each. Every card: cost, power, guard, ability, rarity.
export const FACTIONS = {
  ember: { name: 'Ember', color: '#ff7a3c', dark: '#7a2c10', glyph: '▲', beats: 'thorn' },
  tide:  { name: 'Tide',  color: '#38b6ff', dark: '#0d4a70', glyph: '●', beats: 'ember' },
  thorn: { name: 'Thorn', color: '#7ee06a', dark: '#2c5c1e', glyph: '◆', beats: 'tide' },
  void:  { name: 'Void',  color: '#c07bff', dark: '#4a2470', glyph: '✦', beats: null },
};
export const ABILITIES = {
  none:    { name: '',        text: '' },
  rush:    { name: 'Rush',    text: 'Strikes the turn it lands.' },
  guard:   { name: 'Guard',   text: 'Enemies must strike this first.' },
  drain:   { name: 'Drain',   text: 'Heals your hero for damage dealt.' },
  venom:   { name: 'Venom',   text: 'Destroys any card it wounds.' },
  surge:   { name: 'Surge',   text: '+2 power while you hold 3+ cards.' },
  echo:    { name: 'Echo',    text: 'Draw a card when played.' },
  thorns:  { name: 'Thorns',  text: 'Attackers take 2 back.' },
  pierce:  { name: 'Pierce',  text: 'Excess damage hits the hero.' },
  ward:    { name: 'Ward',    text: 'Ignores the first wound.' },
  rally:   { name: 'Rally',   text: 'Your other cards get +1 power.' },
  leech:   { name: 'Leech',   text: 'Steals 2 life from enemy hero.' },
  rebirth: { name: 'Rebirth', text: 'Returns once with 1 guard.' },
};
// [name, faction, cost, power, guard, ability, rarity]
const RAW = [
  ['Cinder Imp','ember',1,2,1,'rush','common'],['Ash Hound','ember',2,3,2,'none','common'],
  ['Coal Brute','ember',3,4,3,'none','common'],['Magma Ram','ember',4,5,4,'pierce','rare'],
  ['Pyre Witch','ember',3,3,3,'echo','rare'],['Ember Knight','ember',4,4,5,'guard','rare'],
  ['Flame Dancer','ember',2,2,2,'surge','common'],['Cinder Giant','ember',6,7,6,'none','epic'],
  ['Spark Thief','ember',1,1,1,'echo','common'],['Inferno Herald','ember',5,6,4,'rally','epic'],
  ['Ash Phoenix','ember',5,5,3,'rebirth','legendary'],['Volcano Titan','ember',8,9,9,'pierce','legendary'],
  ['Tide Sprite','tide',1,1,2,'echo','common'],['Reef Guard','tide',2,1,4,'guard','common'],
  ['Wave Rider','tide',3,3,3,'rush','common'],['Mist Oracle','tide',3,2,4,'echo','rare'],
  ['Coral Golem','tide',4,3,6,'ward','rare'],['Storm Eel','tide',4,5,3,'venom','rare'],
  ['Pearl Cleric','tide',2,1,3,'drain','common'],['Deep Leviathan','tide',7,8,8,'guard','epic'],
  ['Foam Dancer','tide',2,3,1,'surge','common'],['Tsunami Sage','tide',5,4,5,'rally','epic'],
  ['Abyss Queen','tide',6,6,6,'drain','legendary'],['Kraken Prime','tide',9,10,10,'pierce','legendary'],
  ['Sprout Cub','thorn',1,1,2,'none','common'],['Bramble Boar','thorn',2,2,3,'thorns','common'],
  ['Vine Archer','thorn',3,4,2,'pierce','common'],['Moss Elder','thorn',3,2,5,'guard','rare'],
  ['Thorn Viper','thorn',3,2,2,'venom','rare'],['Oak Warden','thorn',5,4,7,'thorns','rare'],
  ['Petal Trickster','thorn',2,2,2,'echo','common'],['Grove Titan','thorn',6,6,8,'guard','epic'],
  ['Seed Sprinter','thorn',1,2,1,'rush','common'],['Bloom Herald','thorn',4,3,4,'rally','epic'],
  ['Elder Treant','thorn',7,7,10,'rebirth','legendary'],['Worldroot','thorn',9,8,12,'ward','legendary'],
  ['Shade Rat','void',1,2,1,'leech','common'],['Gloom Acolyte','void',2,2,2,'echo','common'],
  ['Void Reaver','void',3,4,2,'drain','common'],['Night Stalker','void',4,5,3,'venom','rare'],
  ['Umbral Shield','void',3,1,6,'guard','rare'],['Star Eater','void',6,7,5,'leech','epic'],
  ['Echo Wraith','void',2,3,1,'surge','common'],['Dusk Oracle','void',4,3,4,'echo','rare'],
  ['Rift Hound','void',2,3,2,'rush','common'],['Nebula Herald','void',5,5,5,'rally','epic'],
  ['Void Empress','void',7,8,7,'ward','legendary'],['The Hollow Star','void',10,12,12,'drain','legendary'],
];
export const CARDS = RAW.map((r, i) => ({
  id: i, name: r[0], faction: r[1], cost: r[2], power: r[3], guard: r[4],
  ability: r[5], rarity: r[6],
}));
export const RARITY_COLOR = { common: '#b8c4d4', rare: '#38b6ff', epic: '#c07bff', legendary: '#ffc93c' };
export function buildDeck(rng, factions) {
  const pool = CARDS.filter(c => factions.includes(c.faction));
  const deck = [];
  for (let i = 0; i < 24; i++) deck.push(pool[Math.floor(rng() * pool.length)].id);
  return deck;
}
