// The Ash Warden's brain: scores every playable card and plays the best while it is worth it.
// Tuned by simulation: greedy play on both sides gives the player a slight edge,
// so the Warden prefers efficient damage and only heals when actually hurt.
import { G, sleep } from "./state.js";
import { MAX_HP } from "./cards.js";
import { playCard } from "./engine.js";

export function aiScore(card){
  const me = G.enemy, foe = G.player, fx = card.fx;
  let s = 0;
  if (fx.dmg){
    const effective = fx.pierce ? fx.dmg : Math.max(0, fx.dmg - foe.shield) + Math.min(fx.dmg, foe.shield) * .35;
    s += effective * 1.15;
    if (foe.hp <= fx.dmg) s += 60;                    // lethal — take it
    if (foe.hp <= 12) s += fx.dmg * .5;               // press the advantage
  }
  if (fx.burn) s += fx.burn * 1.6;
  if (fx.shield) s += fx.shield * (me.hp <= 14 ? .95 : .55) - Math.max(0, me.shield - 12) * .8;
  if (fx.heal){
    const missing = MAX_HP - me.hp;
    if (missing <= 2) return -10;                     // don't waste heals at full HP
    s += Math.min(fx.heal, missing) * (me.hp <= 14 ? 1.25 : .8);
  }
  if (fx.draw) s += fx.draw * 2.6;
  if (fx.energy) s += 4;
  s -= card.cost * .4;
  return s + Math.random() * 1.2;                     // a little unpredictability
}

export async function aiTurn(){
  await sleep(650);
  while (!G.over){
    const me = G.enemy;
    let best = -1, bestScore = 0.6;                   // only play cards worth playing
    me.hand.forEach((card, i) => {
      if (card.cost <= me.energy){
        const s = aiScore(card);
        if (s > bestScore){ bestScore = s; best = i; }
      }
    });
    if (best === -1) break;
    await playCard(me, best);
    await sleep(420);
  }
}
