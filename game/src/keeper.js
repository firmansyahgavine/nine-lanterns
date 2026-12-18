// The Keeper's mind. Her mood is shown on the table before she plays,
// so her choices can be read and countered: that is the game.

import { effectiveValue, SUITS } from "./cards.js";

export const MOODS = [
  { id: "greedy", label: "greedy — wants this trick" },
  { id: "patient", label: "patient — saving strength" },
  { id: "kindler", label: "kindling — loves the lit suit" },
];

// Score every card in her hand for the situation she faces. When she
// answers a led card she can see it; when she leads she plays blind
// and values raw strength plus the kindle she might light.
function scoreCard(card, ledCard, kindledSuit, mood) {
  const eff = effectiveValue(card, ledCard ? ledCard.suit : null, kindledSuit);
  let score = eff;
  if (ledCard) {
    const ledEff = effectiveValue(ledCard, card.suit, kindledSuit);
    if (eff > ledEff) score += 6 - (eff - ledEff); // win, but cheaply
    else score -= card.value; // losing with a big card hurts twice
  }
  if (mood === "greedy") score += card.value * 0.9;
  if (mood === "patient") score -= card.value * 0.9;
  if (mood === "kindler" && kindledSuit && card.suit === kindledSuit) score += 5;
  // A 9 is a flare: hoard it unless greedy or it wins the trick outright.
  if (card.value === 9 && mood !== "greedy") score -= 4;
  return score;
}

export function chooseKeeperCard(hand, ledCard, kindledSuit, mood, rng, storm) {
  let best = 0;
  let bestScore = -Infinity;
  hand.forEach((card, index) => {
    const score = scoreCard(card, ledCard, kindledSuit, mood)
      + rng() * (storm ? 0.3 : 5.5); // a calm Keeper sometimes misreads
    if (score > bestScore) { bestScore = score; best = index; }
  });
  return best;
}

export function moodForTrick(trickNumber, rng) {
  return MOODS[Math.floor(rng() * MOODS.length)];
}

export function keeperTaunt(winner, mood) {
  if (winner === "keeper") {
    return mood === "greedy"
      ? "The Keeper takes it, smiling. “Mine.”"
      : "The Keeper gathers the trick without a word.";
  }
  if (winner === "player") return "Your lantern flares. The Keeper narrows her eyes.";
  return "Dead even — the lantern pot grows.";
}

export { SUITS };
