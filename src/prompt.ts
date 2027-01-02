import { yaoName, type CastResult, type MovingLine } from "./casting";
import { formatHexagram } from "./hexagrams";
import { formatTrigram } from "./trigrams";

export const BLANK_QUESTION_GUIDANCE =
  "未填寫特定問題，請就整體象意提供一般指引";

export const LINE_PLACES = ["初爻", "二爻", "三爻", "四爻", "五爻", "上爻"] as const;

export function linePlace(movingLine: MovingLine | number): string {
  return LINE_PLACES[movingLine - 1] ?? "";
}

export function askedMatter(question: string): string {
  const trimmed = question.trim();
  return trimmed.length > 0 ? trimmed : BLANK_QUESTION_GUIDANCE;
}

function formatLinePolarity(yang: boolean): string {
  return yang ? "陽" : "陰";
}

function formatPrimaryLines(result: CastResult): string {
  return result.primary.lines
    .map((bit, index) => {
      const position = (index + 1) as MovingLine;
      const yang = bit === 1;
      const moving = position === result.movingLine ? "，動爻" : "";
      return `${linePlace(position)}：${formatLinePolarity(yang)}（${yaoName(position, yang)}${moving}）`;
    })
    .join("\n");
}

/**
 * Build a Traditional Chinese Grok prompt from a locked cast result.
 * User-provided question text is inserted as plain text, never HTML-escaped.
 */
export function buildGrokPrompt(result: CastResult, question: string): string {
  const asked = askedMatter(question);
  const movingPlace = linePlace(result.movingLine);
  const movingYang = result.primary.lines[result.movingLine - 1] === 1;

  return [
    "你是熟悉《周易》義理的解卦助手。請根據下列已由程式計算鎖定的起卦結果，以繁體中文提供解讀。",
    "",
    "【所問事項】",
    asked,
    "",
    "【三個起卦數字】",
    `第一數（內卦）：${result.numbers.num1}`,
    `第二數（外卦）：${result.numbers.num2}`,
    `第三數（動爻）：${result.numbers.num3}`,
    "",
    "【本卦】",
    `卦名：${formatHexagram(result.primary.hexagram)}`,
    `上卦（外卦）：${formatTrigram(result.primary.outer)}`,
    `下卦（內卦）：${formatTrigram(result.primary.inner)}`,
    "六爻陰陽（由初爻至上爻）：",
    formatPrimaryLines(result),
    "",
    "【動爻】",
    `位置：${movingPlace}`,
    `爻名：${yaoName(result.movingLine, movingYang)}`,
    `變化：${result.movingLineChange}`,
    "",
    "【變卦（之卦）】",
    `卦名：${formatHexagram(result.relating.hexagram)}`,
    `上卦（外卦）：${formatTrigram(result.relating.outer)}`,
    `下卦（內卦）：${formatTrigram(result.relating.inner)}`,
    "",
    "【易學網參考連結】",
    `本卦：${result.primary.hexagram.url}`,
    `變卦：${result.relating.hexagram.url}`,
    "",
    "【解讀要求】",
    "1. 嚴格以上述本卦、動爻、變卦為準，不要重新起卦或更改卦象；若對古籍原文不確定，不要憑空編造卦辭或爻辭。",
    "2. 語氣沉穩克制、客觀務實、不迷信、不誇大吉凶。",
    "3. 先簡釋卦爻，再落實建議。",
    "4. 以繁體中文按以下四個小節回覆：",
    "   1. 本卦象意（簡明說明本卦結構與目前處境）",
    "   2. 動爻重點（說明動爻所指的關鍵變化與提醒）",
    "   3. 變卦趨勢（說明事情演變方向與潛在結果）",
    "   4. 具體建議（結合所問事項，給出務實可行的行動與心態建議）",
  ].join("\n");
}
