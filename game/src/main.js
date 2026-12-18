// Entry point: turn flow between you and the Ash Warden, button wiring, title-screen showcase.
import { G, $, setSpeed } from "./state.js";
import { CARD_DEFS } from "./cards.js";
import { newGame, playCard, startTurn } from "./engine.js";
import { aiTurn } from "./ai.js";
import { render, log, cardHTML } from "./render.js";
import { banner } from "./fx.js";

export async function beginPlayerTurn(first){
  G.turn = "player";
  if (!first) await banner("Your Turn");
  const alive = await startTurn(G.player);
  G.busy = false;
  render();
  if (!alive) return;
  log(`<span class="sys">— Round ${G.round}: your move (${G.player.energy} energy) —</span>`);
}

export async function endPlayerTurn(){
  if (G.busy || G.over || G.turn !== "player") return;
  G.busy = true; G.turn = "enemy"; render();
  await banner("Ash Warden's Turn");
  const alive = await startTurn(G.enemy);
  if (alive && !G.over){
    await aiTurn();
  }
  if (G.over) return;
  G.round += 1;
  await beginPlayerTurn(false);
}

export async function startDuel(){
  newGame();
  $("log").innerHTML = "";
  log(`<span class="sys">The Ash Warden rises from the cold hearth. Duel!</span>`);
  $("titleScreen").classList.add("hidden");
  $("endScreen").classList.add("hidden");
  render();
  await banner("Duel!");
  await beginPlayerTurn(true);
}

$("startBtn").addEventListener("click", startDuel);
$("againBtn").addEventListener("click", startDuel);
$("restartBtn").addEventListener("click", () => { if (G) startDuel(); });
$("endTurnBtn").addEventListener("click", endPlayerTurn);

// title-screen showcase: three signature cards
(function(){
  const picks = ["inferno", "aegis", "arc"].map(id => CARD_DEFS.find(c => c.id === id));
  $("showcase").innerHTML = picks.map(c => cardHTML(c)).join("");
  newGame();            // so the board behind the title screen looks alive
  G.player.energy = G.player.maxEnergy = 3;
  render();
})();

/* Small handle for automated testing / screenshots. */
window.__emberfall = {
  get state(){ return G; },
  startDuel, playCard, endPlayerTurn,
  setSpeed(v){ setSpeed(v); },
};
