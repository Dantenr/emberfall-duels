// Duel engine: sides, decks, drawing, damage, card effects, playing cards and turn starts.
import { G, setG, sleep, SPEED } from "./state.js";
import { MAX_HP, MAX_SHIELD, HAND_LIMIT, OPENING_HAND, buildDeck } from "./cards.js";
import { render, log, showEnd } from "./render.js";
import { floatNum, shakeHero, flyCard } from "./fx.js";
import { blip } from "./audio.js";

function newSide(name){
  return { name, hp:MAX_HP, shield:0, burn:0, energy:0, maxEnergy:0,
           deck:buildDeck(), hand:[], discard:[], fatigue:0 };
}

export function newGame(){
  setG({ round:1, turn:"player", busy:true, over:false,
        player:newSide("You"), enemy:newSide("Ash Warden"),
        stats:{ cardsPlayed:0, damageDealt:0 } });
  for (let i=0;i<OPENING_HAND;i++){ drawCard(G.player,true); drawCard(G.enemy,true); }
}

export function drawCard(side, silent){
  if (side.deck.length === 0){
    side.fatigue += 1;
    log(`<b>${side.name}</b> reaches into an empty deck — fatigue <span class="dmg">-${side.fatigue} HP</span>.`);
    hurt(side, side.fatigue, true);
    return null;
  }
  const card = side.deck.pop();
  if (side.hand.length >= HAND_LIMIT){
    side.discard.push(card);
    if (!silent) log(`<b>${side.name}</b>'s hand is full — <b>${card.name}</b> burns away.`);
    return null;
  }
  side.hand.push(card);
  return card;
}

export function hurt(side, amount, pierce){
  let remaining = amount, absorbed = 0;
  if (!pierce && side.shield > 0){
    absorbed = Math.min(side.shield, remaining);
    side.shield -= absorbed; remaining -= absorbed;
  }
  side.hp = Math.max(0, side.hp - remaining);
  return { hpLost:remaining, absorbed };
}

export function applyEffects(attacker, defender, card){
  const fx = card.fx, events = [];
  if (fx.dmg){
    const r = hurt(defender, fx.dmg, !!fx.pierce);
    events.push({kind:"dmg", target:defender, amount:fx.dmg, hpLost:r.hpLost, absorbed:r.absorbed, pierce:!!fx.pierce});
    if (attacker === G.player) G.stats.damageDealt += r.hpLost;
  }
  if (fx.burn){ defender.burn += fx.burn; events.push({kind:"burn", target:defender, amount:fx.burn}); }
  if (fx.shield){
    attacker.shield = Math.min(MAX_SHIELD, attacker.shield + fx.shield);
    events.push({kind:"shield", target:attacker, amount:fx.shield});
  }
  if (fx.heal){
    const healed = Math.min(MAX_HP - attacker.hp, fx.heal);
    attacker.hp += healed;
    events.push({kind:"heal", target:attacker, amount:healed});
  }
  if (fx.energy){ attacker.energy += fx.energy; events.push({kind:"energy", target:attacker, amount:fx.energy}); }
  if (fx.draw){
    for (let i=0;i<fx.draw;i++) drawCard(attacker);
    events.push({kind:"draw", target:attacker, amount:fx.draw});
  }
  return events;
}

export function checkEnd(){
  if (G.over) return true;
  if (G.enemy.hp <= 0 || G.player.hp <= 0){
    G.over = true; G.turn = "over"; G.busy = true;
    render();
    setTimeout(showEnd, 900 / SPEED);
    return true;
  }
  return false;
}

export async function playCard(side, handIndex){
  const foe = side === G.player ? G.enemy : G.player;
  const card = side.hand[handIndex];
  if (!card || card.cost > side.energy || G.over) return false;
  side.energy -= card.cost;
  side.hand.splice(handIndex, 1);
  side.discard.push(card);
  if (side === G.player) G.stats.cardsPlayed += 1;
  log(`<b>${side.name}</b> plays <b>${card.icon} ${card.name}</b>.`);
  render();
  await flyCard(card, side);
  const events = applyEffects(side, foe, card);
  for (const ev of events){
    if (ev.kind === "dmg"){
      floatNum(ev.target, "-" + ev.hpLost + (ev.absorbed ? ` (🛡️${ev.absorbed})` : ""), "#ff8a7a");
      shakeHero(ev.target);
      log(`&nbsp;&nbsp;↳ <span class="dmg">${ev.hpLost} damage</span> to <b>${ev.target.name}</b>` +
          (ev.absorbed ? ` (${ev.absorbed} absorbed by Shield)` : "") + (ev.pierce ? " — pierces Shield!" : "") + ".");
      blip(160, .12, "sawtooth");
    } else if (ev.kind === "heal" && ev.amount > 0){
      floatNum(ev.target, "+" + ev.amount, "#8be04e");
      log(`&nbsp;&nbsp;↳ <span class="good">restores ${ev.amount} HP</span>.`);
      blip(520, .14, "sine");
    } else if (ev.kind === "shield"){
      floatNum(ev.target, "🛡️ +" + ev.amount, "#9fd0ff");
      log(`&nbsp;&nbsp;↳ gains <b>${ev.amount} Shield</b>.`);
      blip(340, .1, "triangle");
    } else if (ev.kind === "burn"){
      floatNum(ev.target, "🔥 Burn " + ev.amount, "#ffb27a");
      log(`&nbsp;&nbsp;↳ applies <b>${ev.amount} Burn</b> to <b>${ev.target.name}</b>.`);
    } else if (ev.kind === "energy"){
      floatNum(ev.target, "⚡ +" + ev.amount, "#ffd98a");
    } else if (ev.kind === "draw"){
      log(`&nbsp;&nbsp;↳ draws ${ev.amount} card${ev.amount>1?"s":""}.`);
    }
    render();
    await sleep(340);
  }
  render();
  checkEnd();
  return true;
}

export async function startTurn(side){
  // Burn ticks first
  if (side.burn > 0){
    const tick = side.burn; side.burn -= 1;
    const r = hurt(side, tick, false);
    log(`🔥 <b>${side.name}</b> burns for <span class="dmg">${r.hpLost}</span>` +
        (r.absorbed ? ` (${r.absorbed} absorbed)` : "") + ".");
    floatNum(side, "-" + r.hpLost + " 🔥", "#ffb27a");
    shakeHero(side); render();
    await sleep(520);
    if (checkEnd()) return false;
  }
  side.maxEnergy = Math.min(2 + G.round, 7);
  side.energy = side.maxEnergy;
  drawCard(side);                       // fatigue can kill: an empty deck must end the duel
  render();
  if (checkEnd()) return false;
  return true;
}
