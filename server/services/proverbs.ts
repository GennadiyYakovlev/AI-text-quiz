// Curated list of popular proverbs for the quiz
export const PROVERBS = [
  "A picture is worth a thousand words",
  "Actions speak louder than words",
  "All that glitters is not gold",
  "Better late than never",
  "Don't count your chickens before they hatch",
  "Don't judge a book by its cover",
  "Don't put all your eggs in one basket",
  "Every cloud has a silver lining",
  "The early bird catches the worm",
  "Fortune favors the bold",
  "Good things come to those who wait",
  "Haste makes waste",
  "If you can't beat them, join them",
  "It's better to be safe than sorry",
  "Knowledge is power",
  "Laughter is the best medicine",
  "Many hands make light work",
  "Money doesn't grow on trees",
  "No pain, no gain",
  "One man's trash is another man's treasure",
  "Practice makes perfect",
  "Rome wasn't built in a day",
  "The grass is always greener on the other side",
  "Time heals all wounds",
  "Two heads are better than one",
  "When life gives you lemons, make lemonade",
  "Where there's a will, there's a way",
  "You can't have your cake and eat it too",
  "A bird in the hand is worth two in the bush",
  "Many drops make an ocean"
];

export function getRandomProverbs(count: number): string[] {
  const shuffled = [...PROVERBS].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

export function getRandomProverb(): string {
  return PROVERBS[Math.floor(Math.random() * PROVERBS.length)];
}
