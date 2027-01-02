import { describe, expect, it } from "vitest";
import { castHexagram, type MovingLine } from "./casting";
import { escapeHtml } from "./escape";
import {
  BLANK_QUESTION_GUIDANCE,
  askedMatter,
  buildGrokPrompt,
  linePlace,
} from "./prompt";

function numberForMovingLine(line: MovingLine): number {
  const remainder = line === 6 ? 0 : line;
  for (let value = 100; value <= 999; value += 1) {
    if (value % 6 === remainder) {
      return value;
    }
  }
  throw new Error(`No three-digit number for moving line ${line}`);
}

function renderPreviewHtml(prompt: string): string {
  return `<pre class="prompt-preview" data-prompt-preview>${escapeHtml(prompt)}</pre>`;
}

const JIN_CAST = {
  numbers: { num1: 104, num2: 107, num3: 103 },
  name: "測試",
  question: "可否出行",
} as const;

describe("asked matter", () => {
  it("keeps a filled Traditional Chinese question", () => {
    expect(askedMatter("  可否出行  ")).toBe("可否出行");
  });

  it("uses the blank-question guidance when the question is empty", () => {
    expect(askedMatter("")).toBe(BLANK_QUESTION_GUIDANCE);
    expect(askedMatter("   ")).toBe(BLANK_QUESTION_GUIDANCE);
  });
});

describe("Grok prompt with and without a user question", () => {
  it("includes the user question when one was entered", () => {
    const result = castHexagram(JIN_CAST.numbers, JIN_CAST.name, JIN_CAST.question);
    const prompt = buildGrokPrompt(result, JIN_CAST.question);

    expect(prompt).toContain("【所問事項】");
    expect(prompt).toContain("可否出行");
    expect(prompt).not.toContain(BLANK_QUESTION_GUIDANCE);
  });

  it("states the blank-question guidance when no question was entered", () => {
    const result = castHexagram(JIN_CAST.numbers, JIN_CAST.name, "");
    const prompt = buildGrokPrompt(result, "");

    expect(prompt).toContain("【所問事項】");
    expect(prompt).toContain(BLANK_QUESTION_GUIDANCE);
  });
});

describe("locked cast facts in the Grok prompt", () => {
  it("locks numbers, primary hexagram, moving line, relating hexagram, and eee-learning URLs", () => {
    const result = castHexagram(JIN_CAST.numbers, JIN_CAST.name, JIN_CAST.question);
    const prompt = buildGrokPrompt(result, JIN_CAST.question);

    expect(prompt).toContain("第一數（內卦）：104");
    expect(prompt).toContain("第二數（外卦）：107");
    expect(prompt).toContain("第三數（動爻）：103");

    expect(prompt).toContain("卦名：晉卦（火地晉）");
    expect(prompt).toContain("上卦（外卦）：離（火）");
    expect(prompt).toContain("下卦（內卦）：坤（地）");
    expect(prompt).toContain("初爻：陰（初六，動爻）");
    expect(prompt).toContain("二爻：陰（六二）");
    expect(prompt).toContain("三爻：陰（六三）");
    expect(prompt).toContain("四爻：陽（九四）");
    expect(prompt).toContain("五爻：陰（六五）");
    expect(prompt).toContain("上爻：陽（上九）");

    expect(prompt).toContain("位置：初爻");
    expect(prompt).toContain("爻名：初六");
    expect(prompt).toContain("變化：陰變陽");

    expect(prompt).toContain("卦名：噬嗑卦（火雷噬嗑）");
    expect(prompt).toContain("下卦（內卦）：震（雷）");

    expect(prompt).toContain("本卦：https://www.eee-learning.com/book/neweee35");
    expect(prompt).toContain("變卦：https://www.eee-learning.com/book/neweee21");
    expect(result.primary.hexagram.url).toBe("https://www.eee-learning.com/book/neweee35");
    expect(result.relating.hexagram.url).toBe("https://www.eee-learning.com/book/neweee21");
  });

  it("includes Grok instructions for locked facts, tone, and four reply sections", () => {
    const result = castHexagram(JIN_CAST.numbers, JIN_CAST.name, JIN_CAST.question);
    const prompt = buildGrokPrompt(result, JIN_CAST.question);

    expect(prompt).toContain(
      "嚴格以上述本卦、動爻、變卦為準，不要重新起卦或更改卦象；若對古籍原文不確定，不要憑空編造卦辭或爻辭。",
    );
    expect(prompt).toContain("語氣沉穩克制、客觀務實、不迷信、不誇大吉凶。");
    expect(prompt).toContain("先簡釋卦爻，再落實建議。");
    expect(prompt).toContain("1. 本卦象意（簡明說明本卦結構與目前處境）");
    expect(prompt).toContain("2. 動爻重點（說明動爻所指的關鍵變化與提醒）");
    expect(prompt).toContain("3. 變卦趨勢（說明事情演變方向與潛在結果）");
    expect(prompt).toContain("4. 具體建議（結合所問事項，給出務實可行的行動與心態建議）");
  });
});

describe("moving lines across all six positions", () => {
  const expectedPlaces: Record<MovingLine, string> = {
    1: "初爻",
    2: "二爻",
    3: "三爻",
    4: "四爻",
    5: "五爻",
    6: "上爻",
  };

  it.each([1, 2, 3, 4, 5, 6] as const)(
    "marks moving line %s and stays consistent with the relating hexagram URLs",
    (movingLine) => {
      const num3 = numberForMovingLine(movingLine);
      const result = castHexagram(
        { num1: 105, num2: 105, num3 },
        "測試",
        "動爻位置",
      );
      const prompt = buildGrokPrompt(result, "動爻位置");
      const place = expectedPlaces[movingLine];

      expect(result.movingLine).toBe(movingLine);
      expect(linePlace(movingLine)).toBe(place);
      expect(prompt).toContain(`位置：${place}`);
      expect(prompt).toContain(`${place}：`);
      expect(prompt).toContain("，動爻）");
      expect(prompt.match(/，動爻）/g)).toHaveLength(1);
      expect(prompt).toContain(`本卦：${result.primary.hexagram.url}`);
      expect(prompt).toContain(`變卦：${result.relating.hexagram.url}`);
      expect(result.primary.hexagram.url).toMatch(
        /^https:\/\/www\.eee-learning\.com\/book\/neweee\d{2}$/,
      );
      expect(result.relating.hexagram.url).toMatch(
        /^https:\/\/www\.eee-learning\.com\/book\/neweee\d{2}$/,
      );
      expect(result.primary.hexagram.url).not.toBe(result.relating.hexagram.url);
    },
  );

  it("treats num3 % 6 === 0 as 上爻", () => {
    const result = castHexagram(
      { num1: 104, num2: 107, num3: 102 },
      "測試",
      "上爻",
    );
    const prompt = buildGrokPrompt(result, "上爻");

    expect(102 % 6).toBe(0);
    expect(result.remainders.moving).toBe(0);
    expect(result.movingLine).toBe(6);
    expect(prompt).toContain("位置：上爻");
    expect(prompt).toContain("上爻：陽（上九，動爻）");
    expect(prompt).toContain("卦名：豫卦（雷地豫）");
    expect(prompt).toContain("本卦：https://www.eee-learning.com/book/neweee35");
    expect(prompt).toContain("變卦：https://www.eee-learning.com/book/neweee16");
  });
});

describe("question injection stays plain in the prompt and escaped in preview HTML", () => {
  it("keeps HTML and script payloads unescaped in the copied prompt text", () => {
    const question = `"><script>alert('xss')</script><img src=x onerror="alert(1)">`;
    const result = castHexagram(JIN_CAST.numbers, JIN_CAST.name, question);
    const prompt = buildGrokPrompt(result, question);

    expect(prompt).toContain(question);
    expect(prompt).toContain("<script>alert('xss')</script>");
    expect(prompt).toContain(`<img src=x onerror="alert(1)">`);
    expect(prompt).not.toContain("&lt;script&gt;");
    expect(prompt).not.toContain("&quot;");
  });

  it("escapes the same payload when rendering the preview container", () => {
    const question = `"><script>alert('xss')</script><img src=x onerror="alert(1)">`;
    const result = castHexagram(JIN_CAST.numbers, JIN_CAST.name, question);
    const prompt = buildGrokPrompt(result, question);
    const html = renderPreviewHtml(prompt);

    expect(html).toContain("&lt;script&gt;alert(&#39;xss&#39;)&lt;/script&gt;");
    expect(html).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img");
    expect(html).not.toContain('onerror="');
  });
});
