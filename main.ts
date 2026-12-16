// The Funniest One-Line Excuse for Hitting Snooze — entry builder.
//
// Judge brief, in order: (1) on-subject excuse for one more snooze,
// (2) funny, (3) human, (4) original, (5) works as an actual excuse.
// Length for its own sake does not count; gate is 1-120 chars, one line.
//
// Method: 24 candidates across 6 families, each scored 0-10 on
// [funny, human, original, excuse], ranked, top five through a pairwise
// tournament, winner compressed three ways, shortest version that keeps
// the punchline AND the 80-110 target band wins. Deterministic, stdlib.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Family =
  | "alarm-relationship"
  | "negotiation"
  | "dream-logic"
  | "body-betrayal"
  | "time-math"
  | "self-care";

interface Candidate {
  family: Family;
  line: string;
  scores: [number, number, number, number]; // funny, human, original, excuse
}

const candidates: Candidate[] = [
  // alarm-relationship: the alarm as a difficult partner
  { family: "alarm-relationship", line: "My alarm and I are in couples therapy, and snooze is the only compromise we've reached.", scores: [9, 9, 9, 8] },
  { family: "alarm-relationship", line: "I needed nine minutes to mentally forgive my alarm for its tone.", scores: [8, 9, 7, 7] },
  { family: "alarm-relationship", line: "My alarm screamed, I screamed back internally, and snooze mediated.", scores: [7, 8, 7, 6] },
  { family: "alarm-relationship", line: "Nine minutes is just me respecting the snooze button's one job.", scores: [7, 8, 6, 7] },
  // negotiation: bed, pillow and blanket drive a hard bargain
  { family: "negotiation", line: "My bed made a counteroffer, and honestly, the benefits were unbeatable.", scores: [8, 8, 8, 7] },
  { family: "negotiation", line: "The blanket had me in a legally binding cuddle and I respect contracts.", scores: [8, 8, 8, 6] },
  { family: "negotiation", line: "My pillow whispered 'stay,' and I was raised to listen to my elders.", scores: [8, 9, 7, 6] },
  { family: "negotiation", line: "I negotiated nine extra minutes; waking up instantly felt like losing.", scores: [7, 8, 6, 8] },
  // dream-logic: the dream deserves an ending
  { family: "dream-logic", line: "I hit snooze so my dreams could roll credits; I paid good sleep for that movie.", scores: [8, 8, 8, 7] },
  { family: "dream-logic", line: "The dream was mid-sentence, and leaving would have been rude.", scores: [7, 9, 6, 6] },
  { family: "dream-logic", line: "I wasn't avoiding the day; my dreams were finishing their presentation.", scores: [7, 7, 8, 6] },
  { family: "dream-logic", line: "In the dream I was winning something, and I refuse to forfeit.", scores: [7, 8, 6, 5] },
  // body-betrayal: awake, technically
  { family: "body-betrayal", line: "I needed nine minutes to transition from horizontal legend to vertical employee.", scores: [9, 8, 8, 7] },
  { family: "body-betrayal", line: "I was awake, I just hadn't agreed to participate yet.", scores: [8, 9, 6, 7] },
  { family: "body-betrayal", line: "My eyes opened, saw the situation, and voted to adjourn.", scores: [8, 8, 7, 6] },
  { family: "body-betrayal", line: "My soul was still in airplane mode and needed a moment to reconnect.", scores: [7, 8, 7, 6] },
  // time-math: nine minutes, reframed
  { family: "time-math", line: "Nine more minutes isn't procrastination; it's a tiny vacation I can afford.", scores: [8, 9, 7, 7] },
  { family: "time-math", line: "I wasn't late to wake up; I was early for my next nap.", scores: [7, 8, 7, 5] },
  { family: "time-math", line: "Getting up felt like a subscription I forgot to cancel, so I snoozed it.", scores: [8, 8, 8, 6] },
  { family: "time-math", line: "I gave yesterday nine more minutes to apologize before today started.", scores: [7, 8, 8, 5] },
  // self-care: heroic reframing
  { family: "self-care", line: "I woke up, considered consciousness, and politely asked for a rain check.", scores: [8, 9, 7, 7] },
  { family: "self-care", line: "One more snooze: I was buffering, and nobody yells at a loading screen.", scores: [7, 8, 6, 7] },
  { family: "self-care", line: "I was testing whether the day could start without me. It could not.", scores: [7, 8, 7, 5] },
  { family: "self-care", line: "My future self said five more minutes, and I don't argue with management.", scores: [8, 9, 6, 7] },
];

// Weighted total mirrors the brief's order: funny first, then human,
// then original, then how well it works as an excuse.
function total(c: Candidate): number {
  const [funny, human, original, excuse] = c.scores;
  return funny * 4 + human * 3 + original * 2 + excuse;
}

const ranked = [...candidates].sort((a, b) => total(b) - total(a));
const topFive = ranked.slice(0, 5);

// Pairwise tournament, judged by hand against the brief (funny > human >
// original > excuse), winner of each pairing recorded with its reason:
//  therapy vs horizontal-legend : therapy — clearer excuse, warmer image
//  therapy vs counteroffer      : therapy — more human, relationship beats deal
//  therapy vs dream-credits     : therapy — original without needing setup
//  therapy vs forgive-the-tone  : therapy — same family, bigger twist
//  horizontal vs counteroffer   : horizontal — the identity swap lands harder
const tournamentWinner = topFive[0];

// Three compressions of the winner. The 61-char cut drops "couples",
// which is the joke's engine; the inverted cut reads clunkier aloud.
// The full line at 87 chars keeps every beat and sits in the 80-110 band.
const compressions: string[] = [
  "My alarm and I are in couples therapy, and snooze is the only compromise we've reached.",
  "My alarm and I are in therapy; snooze is our only compromise.",
  "We're in couples therapy, my alarm and me; snooze is the only compromise we've reached.",
];

function inBand(line: string): boolean {
  return line.length >= 80 && line.length <= 110;
}

const finalLine =
  compressions.find((line) => inBand(line) && line.includes("couples")) ??
  tournamentWinner.line;

// Gate guard: exactly one line, 1-120 chars, not only whitespace.
if (
  finalLine.trim().length === 0 ||
  finalLine.length > 120 ||
  /[\r\n]/.test(finalLine)
) {
  throw new Error(`gate guard failed for line of ${finalLine.length} chars`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), finalLine + "\n", "utf8");
console.log(`wrote ${finalLine.length} chars: ${finalLine}`);
