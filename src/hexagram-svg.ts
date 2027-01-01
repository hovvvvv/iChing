import type { LineBit } from "./trigrams";

export interface HexagramSvgOptions {
  lines: readonly LineBit[];
  movingLine?: number;
  title: string;
}

const WIDTH = 168;
const HEIGHT = 196;
const LINE_WIDTH = 112;
const LINE_HEIGHT = 8;
const GAP = 18;
const LEFT = 20;

export function renderHexagramSvg(options: HexagramSvgOptions): string {
  const { lines, movingLine, title } = options;
  const parts: string[] = [
    `<svg class="hexagram-svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-label="${escapeXml(title)}" xmlns="http://www.w3.org/2000/svg">`,
  ];

  for (let visualIndex = 0; visualIndex < 6; visualIndex += 1) {
    const lineIndex = 5 - visualIndex;
    const yang = lines[lineIndex] === 1;
    const moving = movingLine === lineIndex + 1;
    const y = 16 + visualIndex * (LINE_HEIGHT + GAP);
    const fill = moving ? "#A63429" : "#1C1B18";

    if (yang) {
      parts.push(
        `<rect x="${LEFT}" y="${y}" width="${LINE_WIDTH}" height="${LINE_HEIGHT}" fill="${fill}" />`,
      );
    } else {
      const segment = 48;
      parts.push(
        `<rect x="${LEFT}" y="${y}" width="${segment}" height="${LINE_HEIGHT}" fill="${fill}" />`,
      );
      parts.push(
        `<rect x="${LEFT + LINE_WIDTH - segment}" y="${y}" width="${segment}" height="${LINE_HEIGHT}" fill="${fill}" />`,
      );
    }

    if (moving) {
      parts.push(
        `<circle cx="${LEFT + LINE_WIDTH + 16}" cy="${y + LINE_HEIGHT / 2}" r="3.5" fill="#A63429" />`,
      );
    }
  }

  parts.push("</svg>");
  return parts.join("");
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
