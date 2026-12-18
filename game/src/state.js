// Shared duel state and tiny DOM/timing helpers every module reads.
export let G = null;                 // the live duel, set by engine.newGame()
export function setG(value) { G = value; }

export let SPEED = 1;                // animation speed factor (tests may raise it)
export function setSpeed(value) { SPEED = value; }

export const sleep = ms => new Promise(r => setTimeout(r, ms / SPEED));
export const $ = id => document.getElementById(id);
