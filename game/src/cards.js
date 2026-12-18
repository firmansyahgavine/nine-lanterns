// The deck of Nine Lanterns: three suits in a triangle, values 1 to 9.
// Ember melts Thorn, Thorn drinks Tide, Tide douses Ember.

export const SUITS = {
  ember: { name: "EMBER", glyph: "◆", beats: "thorn", verb: "melts" },
  thorn: { name: "THORN", glyph: "▲", beats: "tide", verb: "drinks" },
  tide: { name: "TIDE", glyph: "●", beats: "ember", verb: "douses" },
};

export const SUIT_BONUS = 3;
export const KINDLE_BONUS = 2;
export const START_GLOW = 24;
export const HAND_SIZE = 5;

// A small seeded generator so screenshot scenes and rematches stay honest.
export function makeRng(seed) {
  let state = seed >>> 0 || 1;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function buildDeck(rng) {
  const deck = [];
  for (const suit of Object.keys(SUITS)) {
    for (let value = 1; value <= 9; value++) deck.push({ suit, value });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// What a card counts for in a trick: its face value, plus the suit
// triangle, plus kindling when it repeats the suit that won last trick.
export function effectiveValue(card, opposingSuit, kindledSuit) {
  let total = card.value;
  if (opposingSuit && SUITS[card.suit].beats === opposingSuit) total += SUIT_BONUS;
  if (kindledSuit && card.suit === kindledSuit) total += KINDLE_BONUS;
  return total;
}

export function describeCard(card) {
  return `${card.value} of ${SUITS[card.suit].name.toLowerCase()}`;
}

// Resolve one trick. Returns who takes it and how much glow the loser
// sheds; a dead tie feeds the lantern pot instead.
export function resolveTrick(playerCard, keeperCard, kindledSuit, pot) {
  const playerEff = effectiveValue(playerCard, keeperCard.suit, kindledSuit);
  const keeperEff = effectiveValue(keeperCard, playerCard.suit, kindledSuit);
  if (playerEff === keeperEff) {
    return { winner: "tie", playerEff, keeperEff, damage: 0, nextPot: pot + 2 };
  }
  const winner = playerEff > keeperEff ? "player" : "keeper";
  const margin = Math.abs(playerEff - keeperEff);
  const damage = Math.min(1 + Math.ceil(margin / 2) + pot, 7);
  return { winner, playerEff, keeperEff, damage, nextPot: 0 };
}
