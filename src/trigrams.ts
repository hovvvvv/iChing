export type TrigramId = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type LineBit = 0 | 1;
export type TrigramLines = readonly [LineBit, LineBit, LineBit];

export interface Trigram {
  id: TrigramId;
  name: string;
  image: string;
  /** Bottom-to-top: 1 = yang, 0 = yin. */
  lines: TrigramLines;
}

export const TRIGRAMS: Record<TrigramId, Trigram> = {
  1: { id: 1, name: "乾", image: "天", lines: [1, 1, 1] },
  2: { id: 2, name: "兌", image: "澤", lines: [1, 1, 0] },
  3: { id: 3, name: "離", image: "火", lines: [1, 0, 1] },
  4: { id: 4, name: "震", image: "雷", lines: [1, 0, 0] },
  5: { id: 5, name: "巽", image: "風", lines: [0, 1, 1] },
  6: { id: 6, name: "坎", image: "水", lines: [0, 1, 0] },
  7: { id: 7, name: "艮", image: "山", lines: [0, 0, 1] },
  0: { id: 0, name: "坤", image: "地", lines: [0, 0, 0] },
};

export function isTrigramId(value: number): value is TrigramId {
  return Number.isInteger(value) && value >= 0 && value <= 7;
}

export function getTrigram(id: number): Trigram {
  if (!isTrigramId(id)) {
    throw new Error(`Invalid trigram id: ${id}`);
  }
  return TRIGRAMS[id];
}

export function trigramFromLines(lines: readonly LineBit[]): Trigram {
  if (lines.length !== 3) {
    throw new Error("A trigram must have exactly three lines.");
  }
  const key = lines.join("");
  const found = Object.values(TRIGRAMS).find((trigram) => trigram.lines.join("") === key);
  if (!found) {
    throw new Error(`Unknown trigram lines: ${key}`);
  }
  return found;
}

export function formatTrigram(trigram: Trigram): string {
  return `${trigram.name}（${trigram.image}）`;
}
