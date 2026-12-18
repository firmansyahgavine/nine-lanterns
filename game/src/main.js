// Nine Lanterns: the table, the turns, and the telling of each trick.
// You and the Keeper hold five cards each and 24 glow. Win tricks to
// dim her lantern; bank pairs to mend your own. Nine lanterns watch.

import {
  SUITS, START_GLOW, HAND_SIZE, makeRng, buildDeck,
  effectiveValue, describeCard, resolveTrick,
} from "./cards.js";
import { chooseKeeperCard, moodForTrick, keeperTaunt } from "./keeper.js";
import { sounds, setMuted, isMuted } from "./audio.js";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);

const game = {
  rng: makeRng(20261218),
  deck: [], playerHand: [], keeperHand: [],
  playerGlow: START_GLOW, keeperGlow: START_GLOW,
  oil: 3, pot: 0, kindledSuit: null, leader: "player",
  mood: null, trick: 0, tricksWon: 0, busy: false,
  selected: -1, bankMode: false, bankPicks: [], storm: false,
  ledCard: null, over: false,
};

function cardElement(card, opts = {}) {
  const el = document.createElement("div");
  el.className = `card suit-${card.suit}`;
  if (opts.playable) el.classList.add("playable");
  if (opts.selected) el.classList.add("selected");
  if (opts.bankPick) el.classList.add("bank-pick");
  const suit = SUITS[card.suit];
  el.innerHTML =
    `<span class="corner">${card.value}${suit.glyph}</span>` +
    `<span class="suit-glyph">${suit.glyph}</span>` +
    `<span class="value">${card.value}</span>` +
    `<span class="suit-name">${suit.name}</span>` +
    (opts.eff ? `<span class="eff">counts ${opts.eff}</span>` : "") +
    `<span class="corner br">${card.value}${suit.glyph}</span>`;
  el.title = describeCard(card);
  return el;
}

function lanternsLit() {
  const total = game.playerGlow + game.keeperGlow;
  return Math.max(0, Math.min(9, Math.round((game.playerGlow / Math.max(total, 1)) * 9)));
}

function render() {
  $("player-glow").textContent = game.playerGlow;
  $("keeper-glow").textContent = game.keeperGlow;
  $("oil").textContent = game.oil;
  $("player-glow-fill").style.width = `${(game.playerGlow / START_GLOW) * 100}%`;
  $("keeper-glow-fill").style.width = `${(game.keeperGlow / START_GLOW) * 100}%`;
  $("keeper-mood").textContent = game.mood ? `· ${game.mood.label}` : "";
  $("deck-count").textContent =
    `deck ${game.deck.length} · trick ${game.trick + 1}` +
    (game.kindledSuit ? ` · kindled ${SUITS[game.kindledSuit].glyph}` : "");
  $("pot").textContent = game.pot > 0 ? `✦ lantern pot +${game.pot} on the next trick ✦` : "";
  const lit = lanternsLit();
  $("lanterns").innerHTML = Array.from({ length: 9 }, (_, i) =>
    `<span class="${i < lit ? "lit" : "dark"}">✦</span>`).join("");

  const keeperRow = $("keeper-hand");
  keeperRow.innerHTML = "";
  game.keeperHand.forEach(() => {
    const back = document.createElement("div");
    back.className = "card back";
    keeperRow.appendChild(back);
  });

  const row = $("player-hand");
  row.innerHTML = "";
  game.playerHand.forEach((card, index) => {
    const el = cardElement(card, {
      playable: !game.busy && !game.over,
      selected: index === game.selected,
      bankPick: game.bankPicks.includes(index),
    });
    el.style.animationDelay = `${index * 70}ms`;
    el.addEventListener("click", () => pickCard(index));
    row.appendChild(el);
  });
  $("play-btn").disabled = game.busy || game.selected < 0 || game.bankMode;
  $("bank-btn").classList.toggle("armed", game.bankMode);
  $("bank-btn").textContent = game.bankMode
    ? `Pick two of one suit (${game.bankPicks.length}/2)` : "Bank a pair (B)";
}

function say(text) { $("message").textContent = text; }

function showSlot(who, card, eff) {
  const slot = $(who === "player" ? "player-slot" : "keeper-slot");
  slot.innerHTML = "";
  slot.classList.remove("winner");
  if (card) slot.appendChild(cardElement(card, { eff }));
  else slot.innerHTML = `<span class="slot-label">${who === "player" ? "You" : "Keeper"}</span>`;
}

function drawUp() {
  while (game.playerHand.length < HAND_SIZE && game.deck.length) {
    game.playerHand.push(game.deck.pop());
  }
  while (game.keeperHand.length < HAND_SIZE && game.deck.length) {
    game.keeperHand.push(game.deck.pop());
  }
}

function startGame(storm, seed) {
  game.rng = makeRng(seed || (Date.now() % 2147483647));
  game.deck = buildDeck(game.rng);
  game.playerHand = []; game.keeperHand = [];
  game.playerGlow = START_GLOW; game.keeperGlow = START_GLOW;
  game.oil = 3; game.pot = 0; game.kindledSuit = null;
  game.leader = "player"; game.trick = 0; game.tricksWon = 0;
  game.busy = false; game.selected = -1; game.bankMode = false;
  game.bankPicks = []; game.storm = storm; game.ledCard = null; game.over = false;
  drawUp();
  game.mood = moodForTrick(0, game.rng);
  $("title-screen").classList.add("hidden");
  $("end-screen").classList.add("hidden");
  $("table-screen").classList.remove("hidden");
  showSlot("player", null); showSlot("keeper", null);
  say(storm
    ? "The storm Keeper shuffles. Read her mood, then lead a card."
    : "The Keeper deals by lantern light. You lead the first trick.");
  sounds.deal();
  render();
}

function pickCard(index) {
  if (game.busy || game.over) return;
  if (game.bankMode) {
    const at = game.bankPicks.indexOf(index);
    if (at >= 0) game.bankPicks.splice(at, 1);
    else if (game.bankPicks.length < 2) game.bankPicks.push(index);
    if (game.bankPicks.length === 2) return bankPair();
    render();
    return;
  }
  game.selected = index;
  sounds.deal();
  render();
}

function bankPair() {
  const [a, b] = game.bankPicks.map((i) => game.playerHand[i]);
  game.bankMode = false; game.bankPicks = []; game.selected = -1;
  if (!a || !b || a.suit !== b.suit) {
    say("A banked pair must share a suit. Nothing is spent.");
    render();
    return;
  }
  if (game.oil <= 0) {
    say("No oil left to bank with. The lanterns must burn as they are.");
    render();
    return;
  }
  game.oil -= 1;
  game.playerHand = game.playerHand.filter((c) => c !== a && c !== b);
  game.playerGlow = Math.min(START_GLOW, game.playerGlow + 5);
  drawUp();
  sounds.bank();
  say(`You bank the ${SUITS[a.suit].name.toLowerCase()} pair and mend 5 glow. The Keeper leads.`);
  game.leader = "keeper";
  render();
  setTimeout(keeperLeads, 900);
}

function keeperLeads() {
  if (game.over) return;
  game.busy = true;
  const index = chooseKeeperCard(
    game.keeperHand, null, game.kindledSuit, game.mood.id, game.rng, game.storm);
  game.ledCard = game.keeperHand.splice(index, 1)[0];
  showSlot("keeper", game.ledCard);
  showSlot("player", null);
  sounds.play();
  say(`The Keeper leads the ${describeCard(game.ledCard)}. Answer it — ` +
    `${SUITS[Object.keys(SUITS).find((s) => SUITS[s].beats === game.ledCard.suit)].name.toLowerCase()} counts +3 against it.`);
  game.busy = false;
  render();
}

function playSelected() {
  if (game.busy || game.selected < 0 || game.over) return;
  const playerCard = game.playerHand.splice(game.selected, 1)[0];
  game.selected = -1;
  game.busy = true;
  showSlot("player", playerCard);
  sounds.play();
  render();

  if (game.ledCard) {
    const keeperCard = game.ledCard;
    game.ledCard = null;
    setTimeout(() => settleTrick(playerCard, keeperCard), 650);
  } else {
    say(`You lead the ${describeCard(playerCard)}. The Keeper considers…`);
    setTimeout(() => {
      const index = chooseKeeperCard(
        game.keeperHand, playerCard, game.kindledSuit, game.mood.id, game.rng, game.storm);
      const keeperCard = game.keeperHand.splice(index, 1)[0];
      showSlot("keeper", keeperCard);
      sounds.play();
      render();
      setTimeout(() => settleTrick(playerCard, keeperCard), 700);
    }, 750);
  }
}

function settleTrick(playerCard, keeperCard) {
  const result = resolveTrick(playerCard, keeperCard, game.kindledSuit, game.pot);
  showSlot("player", playerCard, result.playerEff);
  showSlot("keeper", keeperCard, result.keeperEff);
  game.pot = result.nextPot;
  game.trick += 1;

  if (result.winner === "player") {
    game.keeperGlow = Math.max(0, game.keeperGlow - result.damage);
    game.tricksWon += 1;
    game.kindledSuit = playerCard.suit;
    game.leader = "player";
    $("player-slot").classList.add("winner");
    sounds.winTrick();
    say(`${result.playerEff} beats ${result.keeperEff} — the Keeper sheds ${result.damage} glow. ` +
      `${SUITS[playerCard.suit].name} is kindled.`);
  } else if (result.winner === "keeper") {
    game.playerGlow = Math.max(0, game.playerGlow - result.damage);
    game.kindledSuit = keeperCard.suit;
    game.leader = "keeper";
    $("keeper-slot").classList.add("winner");
    $("table-screen").classList.add("shake");
    setTimeout(() => $("table-screen").classList.remove("shake"), 450);
    sounds.loseTrick();
    say(`${result.keeperEff} beats ${result.playerEff} — you shed ${result.damage} glow. ` +
      keeperTaunt("keeper", game.mood.id));
  } else {
    game.kindledSuit = null;
    $("player-slot").classList.add("winner");
    $("keeper-slot").classList.add("winner");
    say(`Both count ${result.playerEff}. ${keeperTaunt("tie", game.mood.id)}`);
  }
  render();
  setTimeout(afterTrick, 1250);
}

function afterTrick() {
  if (game.keeperGlow <= 0) return endGame(true, "Her lantern gutters and goes dark.");
  if (game.playerGlow <= 0) return endGame(false, "Your last lantern sighs out into the dark.");
  drawUp();
  if (game.playerHand.length === 0 || game.keeperHand.length === 0) {
    if (game.playerGlow === game.keeperGlow) {
      return endGame(game.tricksWon * 2 >= game.trick,
        "The deck is spent and the glow is even — tricks decide it.");
    }
    return endGame(game.playerGlow > game.keeperGlow,
      "The deck is spent. The brighter lantern keeps the shore.");
  }
  game.mood = moodForTrick(game.trick, game.rng);
  showSlot("player", null); showSlot("keeper", null);
  game.busy = false;
  render();
  if (game.leader === "keeper") {
    say("The Keeper won the lead. Watch her mood…");
    setTimeout(keeperLeads, 800);
  } else {
    say("Your lead. Kindle the lit suit, or spring the triangle on her mood.");
  }
}

function endGame(won, reason) {
  game.over = true;
  game.busy = false;
  const lit = won ? 9 : lanternsLit();
  $("end-lanterns").innerHTML = Array.from({ length: 9 }, (_, i) =>
    `<span style="color:${i < lit ? "var(--gold)" : "#3a4266"}">✦</span>`).join("");
  $("end-title").textContent = won ? "DAWN" : "DARK WATER";
  $("end-title").style.color = won ? "var(--gold)" : "#8fa3d9";
  $("end-text").textContent = won
    ? `${reason} All nine lanterns burn, and the Keeper bows you past the reef.`
    : `${reason} The Keeper trims her wick and waits for the next challenger.`;
  $("end-stats").textContent =
    `Tricks won ${game.tricksWon} of ${game.trick} · your glow ${game.playerGlow} · her glow ${game.keeperGlow}` +
    (game.storm ? " · storm Keeper" : " · calm Keeper");
  $("table-screen").classList.add("hidden");
  $("end-screen").classList.remove("hidden");
  if (won) sounds.dawn(); else sounds.dark();
}

// Screenshot scenes: fixed, honest states of the real game, reached the
// same way a player reaches them, only with the seed pinned.
function shotScene(name) {
  if (name === "title") return;
  startGame(name === "storm", 20261218);
  if (name === "play") {
    game.playerGlow = 17; game.keeperGlow = 13; game.pot = 2;
    game.kindledSuit = "ember"; game.trick = 6; game.tricksWon = 4;
    game.playerHand = [
      { suit: "ember", value: 7 }, { suit: "tide", value: 9 },
      { suit: "thorn", value: 4 }, { suit: "ember", value: 3 },
      { suit: "tide", value: 6 },
    ];
    game.keeperHand = game.keeperHand.slice(0, 5);
    game.selected = 0;
    showSlot("keeper", { suit: "thorn", value: 8 }, 8);
    showSlot("player", { suit: "ember", value: 7 }, 12);
    $("player-slot").classList.add("winner");
    say("7 ember kindled counts 12 against 8 thorn — ember melts thorn. The pot is yours to take.");
    render();
  }
  if (name === "win") {
    game.trick = 11; game.tricksWon = 8; game.playerGlow = 14; game.keeperGlow = 0;
    endGame(true, "Her lantern gutters and goes dark.");
  }
  if (name === "loss") {
    game.trick = 12; game.tricksWon = 4; game.playerGlow = 0; game.keeperGlow = 9;
    endGame(false, "Your last lantern sighs out into the dark.");
  }
}

$("start-calm").addEventListener("click", () => startGame(false));
$("start-storm").addEventListener("click", () => startGame(true));
$("again-btn").addEventListener("click", () => startGame(game.storm));
$("play-btn").addEventListener("click", playSelected);
$("bank-btn").addEventListener("click", () => {
  if (game.busy || game.over) return;
  game.bankMode = !game.bankMode;
  game.bankPicks = [];
  say(game.bankMode
    ? "Banking: pick two cards of one suit to mend 5 glow (costs 1 oil, she leads next)."
    : "Banking cancelled. Play a card.");
  render();
});
$("sound-btn").addEventListener("click", () => {
  setMuted(!isMuted());
  $("sound-btn").textContent = isMuted() ? "Sound off (M)" : "Sound on (M)";
});
document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key >= "1" && key <= "5") pickCard(Number(key) - 1);
  else if (key === "enter") playSelected();
  else if (key === "b") $("bank-btn").click();
  else if (key === "m") $("sound-btn").click();
  else if (key === "arrowright" || key === "arrowleft") {
    const step = key === "arrowright" ? 1 : -1;
    const next = (game.selected + step + game.playerHand.length) % game.playerHand.length;
    pickCard(next);
  }
});

if (params.has("shot")) shotScene(params.get("shot"));
