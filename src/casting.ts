import { formatHexagram, getHexagram, type Hexagram } from "./hexagrams";
import {
  formatTrigram,
  getTrigram,
  trigramFromLines,
  type LineBit,
  type Trigram,
  type TrigramId,
} from "./trigrams";

export type MovingLine = 1 | 2 | 3 | 4 | 5 | 6;

export interface CastNumbers {
  num1: number;
  num2: number;
  num3: number;
}

export interface HexagramFigure {
  hexagram: Hexagram;
  outer: Trigram;
  inner: Trigram;
  /** Six lines, bottom to top. */
  lines: LineBit[];
}

export interface CastResult {
  numbers: CastNumbers;
  remainders: {
    inner: TrigramId;
    outer: TrigramId;
    moving: number;
  };
  primary: HexagramFigure;
  relating: HexagramFigure;
  movingLine: MovingLine;
  movingLineName: string;
  movingLineChange: string;
  prayer: string;
}

const YAO_POSITION = ["初", "二", "三", "四", "五", "上"] as const;

export function remainderInner(num1: number): TrigramId {
  return (num1 % 8) as TrigramId;
}

export function remainderOuter(num2: number): TrigramId {
  return (num2 % 8) as TrigramId;
}

export function remainderMoving(num3: number): number {
  return num3 % 6;
}

export function movingLineFromRemainder(remainder: number): MovingLine {
  return (remainder === 0 ? 6 : remainder) as MovingLine;
}

export function yaoName(position: MovingLine, yang: boolean): string {
  const place = YAO_POSITION[position - 1];
  if (position === 1) {
    return yang ? "初九" : "初六";
  }
  if (position === 6) {
    return yang ? "上九" : "上六";
  }
  return yang ? `九${place}` : `六${place}`;
}

export function composeLines(inner: Trigram, outer: Trigram): LineBit[] {
  return [...inner.lines, ...outer.lines];
}

export function figureFromTrigrams(outerId: TrigramId, innerId: TrigramId): HexagramFigure {
  const outer = getTrigram(outerId);
  const inner = getTrigram(innerId);
  return {
    hexagram: getHexagram(outerId, innerId),
    outer,
    inner,
    lines: composeLines(inner, outer),
  };
}

export function changeLine(lines: readonly LineBit[], movingLine: MovingLine): LineBit[] {
  const next = [...lines] as LineBit[];
  const index = movingLine - 1;
  next[index] = next[index] === 1 ? 0 : 1;
  return next;
}

export function figureFromLines(lines: readonly LineBit[]): HexagramFigure {
  const inner = trigramFromLines(lines.slice(0, 3) as LineBit[]);
  const outer = trigramFromLines(lines.slice(3, 6) as LineBit[]);
  return figureFromTrigrams(outer.id, inner.id);
}

export function buildPrayer(name: string, question: string): string {
  return `假爾泰筮有常，${name}今以${question}一事，未知可否。爰質所疑於神之靈，吉凶、得失、悔吝、憂虞，惟爾有神，尚明告之。`;
}

export function castHexagram(
  numbers: CastNumbers,
  name: string,
  question: string,
): CastResult {
  const innerId = remainderInner(numbers.num1);
  const outerId = remainderOuter(numbers.num2);
  const movingRemainder = remainderMoving(numbers.num3);
  const movingLine = movingLineFromRemainder(movingRemainder);

  const primary = figureFromTrigrams(outerId, innerId);
  const yang = primary.lines[movingLine - 1] === 1;
  const relating = figureFromLines(changeLine(primary.lines, movingLine));

  return {
    numbers,
    remainders: {
      inner: innerId,
      outer: outerId,
      moving: movingRemainder,
    },
    primary,
    relating,
    movingLine,
    movingLineName: yaoName(movingLine, yang),
    movingLineChange: yang ? "陽變陰" : "陰變陽",
    prayer: buildPrayer(name, question),
  };
}

export function describeFigure(figure: HexagramFigure): string {
  return `${formatHexagram(figure.hexagram)} · 上${formatTrigram(figure.outer)} · 下${formatTrigram(figure.inner)}`;
}
