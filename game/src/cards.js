// The card pool: 15 original designs, each with cost, element, rules text and effects.
export const CARD_DEFS = [
  { id:"ember",   name:"Ember Strike", icon:"🔥", cost:1, type:"Attack",  el:"fire",
    text:"Deal 4 damage.", flavor:"A spark that remembers the forge.", copies:3, fx:{dmg:4} },
  { id:"frost",   name:"Frost Shard",  icon:"❄️", cost:1, type:"Attack",  el:"frost",
    text:"Deal 3 damage. Gain 2 Shield.", flavor:"Winter, sharpened to a point.", copies:2, fx:{dmg:3, shield:2} },
  { id:"venom",   name:"Venom Dart",   icon:"🐍", cost:1, type:"Attack",  el:"venom",
    text:"Deal 2 damage. Apply 2 Burn.", flavor:"The sting is only the beginning.", copies:2, fx:{dmg:2, burn:2} },
  { id:"slam",    name:"Stone Slam",   icon:"🪨", cost:2, type:"Attack",  el:"stone",
    text:"Deal 7 damage.", flavor:"The mountain always answers.", copies:3, fx:{dmg:7} },
  { id:"aegis",   name:"Aegis Ward",   icon:"🛡️", cost:1, type:"Defense", el:"frost",
    text:"Gain 6 Shield.", flavor:"Hold the line. Hold the light.", copies:2, fx:{shield:6} },
  { id:"skin",    name:"Stone Skin",   icon:"🧱", cost:2, type:"Defense", el:"stone",
    text:"Gain 10 Shield.", flavor:"Flesh forgets. Granite does not.", copies:2, fx:{shield:10} },
  { id:"renewal", name:"Renewal",      icon:"🌿", cost:2, type:"Heal",    el:"nature",
    text:"Restore 7 HP.", flavor:"Green things insist on living.", copies:2, fx:{heal:7} },
  { id:"insight", name:"Insight",      icon:"✨", cost:1, type:"Arcane",  el:"arcane",
    text:"Draw 2 cards.", flavor:"See the duel three moves deep.", copies:2, fx:{draw:2} },
  { id:"surge",   name:"Surge",        icon:"⚡", cost:0, type:"Arcane",  el:"storm",
    text:"Gain 2 Energy this turn.", flavor:"Borrow lightning. Repay never.", copies:1, fx:{energy:2} },
  { id:"arc",     name:"Lightning Arc",icon:"🌩️", cost:3, type:"Attack",  el:"storm",
    text:"Deal 6 damage. Draw 1 card.", flavor:"Thunder keeps its own ledger.", copies:2, fx:{dmg:6, draw:1} },
  { id:"drain",   name:"Drain Soul",   icon:"💀", cost:3, type:"Attack",  el:"shadow",
    text:"Deal 5 damage. Restore 5 HP.", flavor:"What is taken is not wasted.", copies:1, fx:{dmg:5, heal:5} },
  { id:"shatter", name:"Shatter",      icon:"💎", cost:2, type:"Attack",  el:"arcane",
    text:"Deal 4 damage that ignores Shield.", flavor:"Every wall has a singing crack.", copies:1, fx:{dmg:4, pierce:true} },
  { id:"wind",    name:"Second Wind",  icon:"🍃", cost:3, type:"Heal",    el:"nature",
    text:"Restore 5 HP. Draw 2 cards.", flavor:"Breathe in. Begin again.", copies:1, fx:{heal:5, draw:2} },
  { id:"mirror",  name:"Mirror Veil",  icon:"🪞", cost:2, type:"Defense", el:"arcane",
    text:"Gain 5 Shield. Draw 1 card.", flavor:"Let them strike their own reflection.", copies:1, fx:{shield:5, draw:1} },
  { id:"inferno", name:"Inferno",      icon:"🌋", cost:5, type:"Attack",  el:"fire",
    text:"Deal 13 damage.", flavor:"The hearth, unbound at last.", copies:1, fx:{dmg:13} },
];
export const MAX_HP = 30, MAX_SHIELD = 24, HAND_LIMIT = 8, OPENING_HAND = 4;

export function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
export function buildDeck(){
  const deck = [];
  for (const def of CARD_DEFS) for (let i=0;i<def.copies;i++) deck.push(def);
  return shuffle(deck);
}
