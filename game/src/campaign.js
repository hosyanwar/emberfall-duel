// Campaign ladder: 8 named opponents with rising life, decks and AI skill.
export const OPPONENTS = [
  { name: 'Pip the Spark', title: 'Cinder Apprentice', factions: ['ember'], life: 18, skill: 0.2, color: '#ff7a3c', taunt: 'I just learned fire. Wanna see?' },
  { name: 'Marla Reef', title: 'Tide Warden', factions: ['tide'], life: 20, skill: 0.35, color: '#38b6ff', taunt: 'The reef does not hurry. Neither do I.' },
  { name: 'Old Bramble', title: 'Thorn Elder', factions: ['thorn'], life: 22, skill: 0.45, color: '#7ee06a', taunt: 'Every thorn remembers a hand.' },
  { name: 'Sister Ash', title: 'Pyre Confessor', factions: ['ember', 'void'], life: 24, skill: 0.55, color: '#ff9a5c', taunt: 'Confess, and burn cleaner.' },
  { name: 'Captain Undertow', title: 'Storm Privateer', factions: ['tide', 'thorn'], life: 26, skill: 0.65, color: '#4fd8c8', taunt: 'Your deck. My cargo now.' },
  { name: 'The Hollow Choir', title: 'Void Cantors', factions: ['void'], life: 28, skill: 0.75, color: '#c07bff', taunt: 'We sing the space between stars.' },
  { name: 'General Cinderfall', title: 'Ashen Court Marshal', factions: ['ember', 'thorn'], life: 30, skill: 0.85, color: '#ffb03c', taunt: 'Three lanes. Three graves. Choose.' },
  { name: 'EMBERFALL', title: 'The Last Light Itself', factions: ['ember', 'tide', 'thorn', 'void'], life: 34, skill: 1.0, color: '#ffc93c', taunt: 'I am what remains when the sky gives up.' },
];
export const MODES = [
  { id: 'campaign', name: 'CAMPAIGN', desc: 'Climb 8 duels to the Last Light' },
  { id: 'quick', name: 'QUICK DUEL', desc: 'One duel, random courtier' },
  { id: 'draft', name: 'DRAFT', desc: 'Pick 2 factions, fight the ladder' },
  { id: 'endless', name: 'ENDLESS', desc: 'Survive rising courts, score attack' },
];
