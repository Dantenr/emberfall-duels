// Rendering: card faces, hero panels, hands, energy orbs, battle log and the end screen.
import { G, $ } from "./state.js";
import { MAX_HP } from "./cards.js";
import { playCard } from "./engine.js";
import { blip } from "./audio.js";

export function cardHTML(card, extraClass, style){
  return `<div class="card el-${card.el} ${extraClass||""}" style="${style||""}">
    <div class="head"><div class="cost">${card.cost}</div><div class="cname">${card.name}</div></div>
    <div class="art">${card.icon}</div>
    <div class="ctype">${card.type}</div>
    <div class="ctext">${card.text}</div>
    <div class="flavor">“${card.flavor}”</div>
  </div>`;
}

function badgesHTML(side){
  return `<span class="badge shield ${side.shield? "" : "dim"}">🛡️ Shield ${side.shield}</span>` +
         (side.burn ? `<span class="badge burn">🔥 Burn ${side.burn}</span>` : "");
}

export function render(){
  if (!G) return;
  const p = G.player, e = G.enemy;
  $("enemyHpFill").style.width = (e.hp / MAX_HP * 100) + "%";
  $("playerHpFill").style.width = (p.hp / MAX_HP * 100) + "%";
  $("enemyHpText").textContent = `❤️ ${e.hp} / ${MAX_HP}`;
  $("playerHpText").textContent = `❤️ ${p.hp} / ${MAX_HP}`;
  $("enemyBadges").innerHTML = badgesHTML(e);
  $("playerBadges").innerHTML = badgesHTML(p);
  $("enemyHero").classList.toggle("active", G.turn === "enemy" && !G.over);
  $("playerHero").classList.toggle("active", G.turn === "player" && !G.over);
  $("roundLabel").textContent = "Round " + G.round;

  // enemy hand (backs)
  const eh = $("enemyHand"); eh.innerHTML = "";
  e.hand.forEach((_, i) => {
    const d = document.createElement("div");
    d.className = "cardback";
    const mid = (e.hand.length - 1) / 2;
    d.style.setProperty("--tilt", ((i - mid) * 4) + "deg");
    d.style.setProperty("--lift", (Math.abs(i - mid) * 3) + "px");
    eh.appendChild(d);
  });

  // player hand (overlap grows with hand size so 8 cards always fit)
  const hand = $("hand"); hand.innerHTML = "";
  const overlap = p.hand.length <= 5 ? -9 : p.hand.length === 6 ? -16
                : p.hand.length === 7 ? -22 : -28;
  p.hand.forEach((card, i) => {
    const playable = G.turn === "player" && !G.busy && !G.over && card.cost <= p.energy;
    const wrap = document.createElement("div");
    const mid = (p.hand.length - 1) / 2;
    wrap.innerHTML = cardHTML(card, playable ? "playable" : "unplayable",
      `--tilt:${(i-mid)*3.2}deg; --lift:${Math.abs(i-mid)*5}px; z-index:${i+1}; margin:0 ${overlap}px`);
    const el = wrap.firstElementChild;
    el.title = card.name + " — " + card.text;
    el.addEventListener("click", async () => {
      if (G.busy || G.over || G.turn !== "player" || card.cost > p.energy) return;
      G.busy = true; render();
      await playCard(p, i);
      G.busy = false; render();
    });
    hand.appendChild(el);
  });

  // energy orbs
  const er = $("energyRow"); er.innerHTML = "";
  for (let i = 0; i < Math.max(p.maxEnergy, p.energy); i++){
    const o = document.createElement("div");
    o.className = "orb" + (i < p.energy ? "" : " spent");
    er.appendChild(o);
  }
  const lab = document.createElement("span");
  lab.className = "energy-label";
  lab.textContent = `⚡ ${p.energy} / ${p.maxEnergy}`;
  er.appendChild(lab);

  $("deckInfo").innerHTML =
    `🂠 Your deck: <b>${p.deck.length}</b> · Discard: ${p.discard.length}<br>` +
    `🂠 Warden's deck: <b>${e.deck.length}</b> · Hand: ${e.hand.length}`;
  $("endTurnBtn").disabled = G.busy || G.over || G.turn !== "player";
}

export function log(html){
  const el = $("log");
  const div = document.createElement("div");
  div.innerHTML = html;
  el.appendChild(div);
  while (el.children.length > 60) el.removeChild(el.firstChild);
  el.scrollTop = el.scrollHeight;
}

export function showEnd(){
  const won = G.enemy.hp <= 0;
  const t = $("endTitle");
  t.textContent = won ? "🏆 VICTORY" : "💀 DEFEAT";
  t.className = "end-title " + (won ? "win" : "lose");
  $("endText").textContent = won
    ? "The Ash Warden crumbles to cinders. Your flame burns on — champion of Emberfall."
    : "Your flame gutters and dies. The cold hearth keeps its keeper… this time.";
  $("statRounds").textContent = G.round;
  $("statCards").textContent = G.stats.cardsPlayed;
  $("statDamage").textContent = G.stats.damageDealt;
  $("statHp").textContent = G.player.hp;
  $("endScreen").classList.remove("hidden");
  blip(won ? 660 : 140, .5, "triangle");
}
