export interface CaptionCue {
  text: string;
  startSec: number;
  endSec: number;
  emphasis?: boolean;
}

/**
 * Phrase-synced captions locked directly to the real silencedetect boundaries
 * of whatif-studio/projects/ep1-billionaire/audio.mp3 (74.84s).
 */
export const EP1_CAPTIONS: CaptionCue[] = [
  // Scene 1: Bedroom Hook (0.00 - 5.75s)
  { text: "You wake up,", startSec: 0.05, endSec: 0.95 },
  { text: "check your bank app,", startSec: 0.95, endSec: 2.05 },
  { text: "and freeze.", startSec: 2.05, endSec: 2.85, emphasis: true },
  { text: "Your balance says", startSec: 3.10, endSec: 4.15 },
  { text: "ONE BILLION DOLLARS.", startSec: 4.15, endSec: 5.65, emphasis: true },

  // Scene 2: Street Euphoria (5.90 - 15.40s)
  { text: "You scream,", startSec: 5.90, endSec: 6.75 },
  { text: "quit your job over text,", startSec: 6.75, endSec: 8.15 },
  { text: "and run outside to celebrate—", startSec: 8.15, endSec: 9.60 },
  { text: "until you realize", startSec: 9.85, endSec: 10.95 },
  { text: "your neighbor is screaming too.", startSec: 10.95, endSec: 12.35 },
  { text: "Everyone on Earth", startSec: 12.58, endSec: 13.75, emphasis: true },
  { text: "just got a billion dollars.", startSec: 13.75, endSec: 15.30 },

  // Scene 3: Burger Shop (15.80 - 27.80s)
  { text: "You walk into a burger shop", startSec: 15.80, endSec: 17.05 },
  { text: "to buy breakfast.", startSec: 17.05, endSec: 17.85 },
  { text: "Nobody's behind the counter—", startSec: 18.05, endSec: 19.65 },
  { text: "the cashier just quit.", startSec: 19.65, endSec: 21.10, emphasis: true },
  { text: "The owner's still there, smiling,", startSec: 21.35, endSec: 22.85 },
  { text: "and points at the new menu.", startSec: 22.85, endSec: 24.15 },
  { text: "One burger:", startSec: 24.38, endSec: 25.25 },
  { text: "$450,000.", startSec: 25.25, endSec: 27.75, emphasis: true },

  // Scene 4: Luxury Sold Out (28.15 - 39.85s)
  { text: "Okay, forget breakfast—", startSec: 28.15, endSec: 29.45 },
  { text: "you try ordering your dream car.", startSec: 29.45, endSec: 31.45 },
  { text: "Too late.", startSec: 31.65, endSec: 32.35, emphasis: true },
  { text: "50 million people clicked buy", startSec: 32.45, endSec: 34.45 },
  { text: "at the exact same second.", startSec: 34.45, endSec: 35.90 },
  { text: "Every car, house, and flight", startSec: 36.05, endSec: 38.05 },
  { text: "is instantly SOLD OUT.", startSec: 38.05, endSec: 39.80, emphasis: true },

  // Scene 5: Empty Supermarket (40.15 - 51.90s)
  { text: "By noon,", startSec: 40.15, endSec: 40.95 },
  { text: "grocery shelves are wiped clean.", startSec: 40.95, endSec: 42.50 },
  { text: "Truck drivers stopped delivering.", startSec: 42.70, endSec: 44.10 },
  { text: "Farmers stopped harvesting.", startSec: 44.15, endSec: 45.60 },
  { text: "When everybody's a billionaire,", startSec: 45.85, endSec: 47.15 },
  { text: "nobody works for cash—", startSec: 47.15, endSec: 48.55 },
  { text: "so a single carton of milk hits", startSec: 48.72, endSec: 50.30 },
  { text: "$10,000,000.", startSec: 50.30, endSec: 51.85, emphasis: true },

  // Scene 6: Blackout & Cash Mountain (52.15 - 60.55s)
  { text: "By nightfall,", startSec: 52.15, endSec: 53.05 },
  { text: "the power flickers out.", startSec: 53.05, endSec: 54.20, emphasis: true },
  { text: "Power-plant workers went home too.", startSec: 54.40, endSec: 56.00 },
  { text: "Sitting in the dark", startSec: 56.28, endSec: 57.55 },
  { text: "on a mountain of cash", startSec: 57.55, endSec: 58.85, emphasis: true },
  { text: "worth less than the paper.", startSec: 58.85, endSec: 60.50 },

  // Scene 7: Day 3 Barter & Hook (60.85 - 74.85s)
  { text: "By day three,", startSec: 60.85, endSec: 61.75 },
  { text: "money is completely dead.", startSec: 61.75, endSec: 63.40, emphasis: true },
  { text: "People start trading food,", startSec: 63.65, endSec: 65.15 },
  { text: "water, and real skills instead.", startSec: 65.15, endSec: 66.85 },
  { text: "Everyone became a billionaire—", startSec: 67.10, endSec: 69.35 },
  { text: "and somehow went BROKE.", startSec: 69.35, endSec: 71.55, emphasis: true },
  { text: "What's the first thing YOU'D buy", startSec: 71.85, endSec: 73.45 },
  { text: "before prices explode?", startSec: 73.45, endSec: 74.85, emphasis: true },
];
