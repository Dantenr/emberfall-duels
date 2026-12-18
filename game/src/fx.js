// Table effects: turn banners, floating numbers, hero shake and the played-card flight.
import { G, $, sleep, SPEED } from "./state.js";
import { cardHTML } from "./render.js";

export async function banner(text){
  const b = $("banner");
  b.textContent = text;
  b.classList.add("show");
  await sleep(780);
  b.classList.remove("show");
  await sleep(180);
}

function heroEl(side){ return side === G.player ? $("playerHero") : $("enemyHero"); }

export function floatNum(side, text, color){
  const r = heroEl(side).getBoundingClientRect();
  const d = document.createElement("div");
  d.className = "float-num"; d.textContent = text; d.style.color = color;
  d.style.left = (r.left + r.width / 2 - 30 + (Math.random()*40 - 20)) + "px";
  d.style.top = (r.top - 6) + "px";
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 1100 / SPEED);
}

export function shakeHero(side){
  const el = heroEl(side);
  el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake");
}

export async function flyCard(card, side){
  const wrap = document.createElement("div");
  wrap.innerHTML = cardHTML(card, "fly-card");
  const el = wrap.firstElementChild;
  const fromY = side === G.player ? window.innerHeight - 230 : 90;
  el.style.left = (window.innerWidth / 2 - 68) + "px";
  el.style.top = fromY + "px";
  el.style.transform = "scale(.75) rotate(" + (side === G.player ? -4 : 4) + "deg)";
  el.style.opacity = "0";
  document.body.appendChild(el);
  requestAnimationFrame(() => {
    el.style.opacity = "1";
    el.style.top = (window.innerHeight / 2 - 150) + "px";
    el.style.transform = "scale(1.12) rotate(0deg)";
  });
  await sleep(560);
  el.style.opacity = "0";
  el.style.transform = "scale(1.25)";
  await sleep(220);
  el.remove();
}
