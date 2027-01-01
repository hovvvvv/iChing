import { describe, expect, it } from "vitest";
import { HEXAGRAMS, getHexagram } from "./hexagrams";
import { TRIGRAMS, type TrigramId } from "./trigrams";
import {
  buildPrayer,
  castHexagram,
  changeLine,
  composeLines,
  figureFromLines,
  movingLineFromRemainder,
  remainderInner,
  remainderMoving,
  remainderOuter,
  yaoName,
} from "./casting";
import { escapeHtml } from "./escape";
import { parseThreeDigit, validateCastInput } from "./validation";

/** Independent Earlier Heaven lines, bottom to top. Not imported from implementation. */
const STANDARD_TRIGRAM_LINES: Record<number, readonly [0 | 1, 0 | 1, 0 | 1]> = {
  1: [1, 1, 1],
  2: [1, 1, 0],
  3: [1, 0, 1],
  4: [1, 0, 0],
  5: [0, 1, 1],
  6: [0, 1, 0],
  7: [0, 0, 1],
  0: [0, 0, 0],
};

/**
 * Independent King Wen table written for this suite.
 * Keyed later by `${outer}-${inner}`. Does not read HEXAGRAMS.
 */
const STANDARD_HEXAGRAMS = [
  { number: 1, name: "乾卦", imageName: "乾為天", outer: 1, inner: 1 },
  { number: 2, name: "坤卦", imageName: "坤為地", outer: 0, inner: 0 },
  { number: 3, name: "屯卦", imageName: "水雷屯", outer: 6, inner: 4 },
  { number: 4, name: "蒙卦", imageName: "山水蒙", outer: 7, inner: 6 },
  { number: 5, name: "需卦", imageName: "水天需", outer: 6, inner: 1 },
  { number: 6, name: "訟卦", imageName: "天水訟", outer: 1, inner: 6 },
  { number: 7, name: "師卦", imageName: "地水師", outer: 0, inner: 6 },
  { number: 8, name: "比卦", imageName: "水地比", outer: 6, inner: 0 },
  { number: 9, name: "小畜卦", imageName: "風天小畜", outer: 5, inner: 1 },
  { number: 10, name: "履卦", imageName: "天澤履", outer: 1, inner: 2 },
  { number: 11, name: "泰卦", imageName: "地天泰", outer: 0, inner: 1 },
  { number: 12, name: "否卦", imageName: "天地否", outer: 1, inner: 0 },
  { number: 13, name: "同人卦", imageName: "天火同人", outer: 1, inner: 3 },
  { number: 14, name: "大有卦", imageName: "火天大有", outer: 3, inner: 1 },
  { number: 15, name: "謙卦", imageName: "地山謙", outer: 0, inner: 7 },
  { number: 16, name: "豫卦", imageName: "雷地豫", outer: 4, inner: 0 },
  { number: 17, name: "隨卦", imageName: "澤雷隨", outer: 2, inner: 4 },
  { number: 18, name: "蠱卦", imageName: "山風蠱", outer: 7, inner: 5 },
  { number: 19, name: "臨卦", imageName: "地澤臨", outer: 0, inner: 2 },
  { number: 20, name: "觀卦", imageName: "風地觀", outer: 5, inner: 0 },
  { number: 21, name: "噬嗑卦", imageName: "火雷噬嗑", outer: 3, inner: 4 },
  { number: 22, name: "賁卦", imageName: "山火賁", outer: 7, inner: 3 },
  { number: 23, name: "剝卦", imageName: "山地剝", outer: 7, inner: 0 },
  { number: 24, name: "復卦", imageName: "地雷復", outer: 0, inner: 4 },
  { number: 25, name: "無妄卦", imageName: "天雷無妄", outer: 1, inner: 4 },
  { number: 26, name: "大畜卦", imageName: "山天大畜", outer: 7, inner: 1 },
  { number: 27, name: "頤卦", imageName: "山雷頤", outer: 7, inner: 4 },
  { number: 28, name: "大過卦", imageName: "澤風大過", outer: 2, inner: 5 },
  { number: 29, name: "坎卦", imageName: "坎為水", outer: 6, inner: 6 },
  { number: 30, name: "離卦", imageName: "離為火", outer: 3, inner: 3 },
  { number: 31, name: "咸卦", imageName: "澤山咸", outer: 2, inner: 7 },
  { number: 32, name: "恒卦", imageName: "雷風恒", outer: 4, inner: 5 },
  { number: 33, name: "遯卦", imageName: "天山遯", outer: 1, inner: 7 },
  { number: 34, name: "大壯卦", imageName: "雷天大壯", outer: 4, inner: 1 },
  { number: 35, name: "晉卦", imageName: "火地晉", outer: 3, inner: 0 },
  { number: 36, name: "明夷卦", imageName: "地火明夷", outer: 0, inner: 3 },
  { number: 37, name: "家人卦", imageName: "風火家人", outer: 5, inner: 3 },
  { number: 38, name: "睽卦", imageName: "火澤睽", outer: 3, inner: 2 },
  { number: 39, name: "蹇卦", imageName: "水山蹇", outer: 6, inner: 7 },
  { number: 40, name: "解卦", imageName: "雷水解", outer: 4, inner: 6 },
  { number: 41, name: "損卦", imageName: "山澤損", outer: 7, inner: 2 },
  { number: 42, name: "益卦", imageName: "風雷益", outer: 5, inner: 4 },
  { number: 43, name: "夬卦", imageName: "澤天夬", outer: 2, inner: 1 },
  { number: 44, name: "姤卦", imageName: "天風姤", outer: 1, inner: 5 },
  { number: 45, name: "萃卦", imageName: "澤地萃", outer: 2, inner: 0 },
  { number: 46, name: "升卦", imageName: "地風升", outer: 0, inner: 5 },
  { number: 47, name: "困卦", imageName: "澤水困", outer: 2, inner: 6 },
  { number: 48, name: "井卦", imageName: "水風井", outer: 6, inner: 5 },
  { number: 49, name: "革卦", imageName: "澤火革", outer: 2, inner: 3 },
  { number: 50, name: "鼎卦", imageName: "火風鼎", outer: 3, inner: 5 },
  { number: 51, name: "震卦", imageName: "震為雷", outer: 4, inner: 4 },
  { number: 52, name: "艮卦", imageName: "艮為山", outer: 7, inner: 7 },
  { number: 53, name: "漸卦", imageName: "風山漸", outer: 5, inner: 7 },
  { number: 54, name: "歸妹卦", imageName: "雷澤歸妹", outer: 4, inner: 2 },
  { number: 55, name: "豐卦", imageName: "雷火豐", outer: 4, inner: 3 },
  { number: 56, name: "旅卦", imageName: "火山旅", outer: 3, inner: 7 },
  { number: 57, name: "巽卦", imageName: "巽為風", outer: 5, inner: 5 },
  { number: 58, name: "兌卦", imageName: "兌為澤", outer: 2, inner: 2 },
  { number: 59, name: "渙卦", imageName: "風水渙", outer: 5, inner: 6 },
  { number: 60, name: "節卦", imageName: "水澤節", outer: 6, inner: 2 },
  { number: 61, name: "中孚卦", imageName: "風澤中孚", outer: 5, inner: 2 },
  { number: 62, name: "小過卦", imageName: "雷山小過", outer: 4, inner: 7 },
  { number: 63, name: "既濟卦", imageName: "水火既濟", outer: 6, inner: 3 },
  { number: 64, name: "未濟卦", imageName: "火水未濟", outer: 3, inner: 6 },
] as const;

const STANDARD_BY_PAIR = new Map(
  STANDARD_HEXAGRAMS.map((item) => [`${item.outer}-${item.inner}`, item]),
);

const STANDARD_BY_LINES = new Map(
  STANDARD_HEXAGRAMS.map((item) => {
    const lines = [
      ...STANDARD_TRIGRAM_LINES[item.inner],
      ...STANDARD_TRIGRAM_LINES[item.outer],
    ].join("");
    return [lines, item] as const;
  }),
);

function numberForTrigram(remainder: number): number {
  for (let value = 100; value <= 999; value += 1) {
    if (value % 8 === remainder) {
      return value;
    }
  }
  throw new Error(`No three-digit number for trigram remainder ${remainder}`);
}

function numberForMovingLine(line: 1 | 2 | 3 | 4 | 5 | 6): number {
  const remainder = line === 6 ? 0 : line;
  for (let value = 100; value <= 999; value += 1) {
    if (value % 6 === remainder) {
      return value;
    }
  }
  throw new Error(`No three-digit number for moving line ${line}`);
}

function standardUrl(number: number): string {
  return `https://www.eee-learning.com/book/neweee${String(number).padStart(2, "0")}`;
}

const ALL_IDS: TrigramId[] = [0, 1, 2, 3, 4, 5, 6, 7];

describe("64 hexagram coverage", () => {
  it("maps every (outer, inner) pair to a unique King Wen number, bits, and URL", () => {
    expect(HEXAGRAMS).toHaveLength(64);

    const numbers = new Set<number>();
    const pairs = new Set<string>();
    const urls = new Set<string>();

    for (const outer of ALL_IDS) {
      for (const inner of ALL_IDS) {
        const hexagram = getHexagram(outer, inner);
        const expectedBits = [...TRIGRAMS[inner].lines, ...TRIGRAMS[outer].lines];
        const rebuilt = figureFromLines(expectedBits);

        expect(hexagram.outer).toBe(outer);
        expect(hexagram.inner).toBe(inner);
        expect(hexagram.number).toBeGreaterThanOrEqual(1);
        expect(hexagram.number).toBeLessThanOrEqual(64);
        expect(hexagram.name.endsWith("卦")).toBe(true);
        expect(hexagram.url).toBe(
          `https://www.eee-learning.com/book/neweee${String(hexagram.number).padStart(2, "0")}`,
        );
        expect(rebuilt.hexagram.number).toBe(hexagram.number);
        expect(rebuilt.lines).toEqual(expectedBits);

        numbers.add(hexagram.number);
        pairs.add(`${outer}-${inner}`);
        urls.add(hexagram.url);
      }
    }

    expect(numbers.size).toBe(64);
    expect(pairs.size).toBe(64);
    expect(urls.size).toBe(64);
    expect([...numbers].sort((a, b) => a - b)).toEqual(
      Array.from({ length: 64 }, (_, index) => index + 1),
    );
    expect(getHexagram(3, 0).name).toBe("晉卦");
    expect(getHexagram(3, 0).url).toContain("neweee35");
    expect(getHexagram(7, 1).name).toBe("大畜卦");
    expect(getHexagram(7, 2).name).toBe("損卦");
  });
});

describe("casting formula", () => {
  it("uses num1 for the inner trigram, num2 for the outer trigram, and num3 for the moving line", () => {
    expect(remainderInner(104)).toBe(0);
    expect(remainderOuter(107)).toBe(3);
    expect(remainderMoving(103)).toBe(1);
    expect(movingLineFromRemainder(0)).toBe(6);
  });

  it("regresses the Jin hexagram bug: 火地晉 changing at the first line becomes 火雷噬嗑", () => {
    const result = castHexagram(
      { num1: 104, num2: 107, num3: 103 },
      "測試",
      "晉卦回歸",
    );

    expect(result.remainders).toEqual({ inner: 0, outer: 3, moving: 1 });
    expect(result.primary.hexagram.name).toBe("晉卦");
    expect(result.primary.hexagram.imageName).toBe("火地晉");
    expect(result.primary.hexagram.number).toBe(35);
    expect(result.primary.hexagram.url).toBe("https://www.eee-learning.com/book/neweee35");
    expect(result.primary.inner.name).toBe("坤");
    expect(result.primary.outer.name).toBe("離");
    expect(result.movingLine).toBe(1);
    expect(result.movingLineName).toBe("初六");
    expect(result.movingLineChange).toBe("陰變陽");
    expect(result.relating.hexagram.name).toBe("噬嗑卦");
    expect(result.relating.hexagram.imageName).toBe("火雷噬嗑");
    expect(result.relating.hexagram.number).toBe(21);
    expect(result.relating.hexagram.url).toBe("https://www.eee-learning.com/book/neweee21");
  });

  it("treats remainder 0 as the top line", () => {
    const result = castHexagram(
      { num1: 104, num2: 107, num3: 102 },
      "測試",
      "上爻",
    );
    expect(result.remainders.moving).toBe(0);
    expect(result.movingLine).toBe(6);
    expect(result.movingLineName).toBe("上九");
    expect(result.movingLineChange).toBe("陽變陰");
    // 晉 upper line yang -> yin: outer 離 [1,0,1] becomes [1,0,0] 震, inner stays 坤 = 雷地豫
    expect(result.relating.hexagram.imageName).toBe("雷地豫");
  });

  it("changes Qian first line into Gou", () => {
    // 乾 inner: 105 % 8 = 1; 乾 outer: 105 % 8 = 1; first line: 103 % 6 = 1
    const result = castHexagram(
      { num1: 105, num2: 105, num3: 103 },
      "測試",
      "乾初爻",
    );
    expect(result.primary.hexagram.imageName).toBe("乾為天");
    expect(result.movingLineName).toBe("初九");
    expect(result.relating.hexagram.name).toBe("姤卦");
    expect(result.relating.hexagram.imageName).toBe("天風姤");
    expect(result.relating.hexagram.url).toBe("https://www.eee-learning.com/book/neweee44");
  });

  it("changes Kun top line into Bo", () => {
    // 坤: 104 % 8 = 0; top line: 102 % 6 = 0
    const result = castHexagram(
      { num1: 104, num2: 104, num3: 102 },
      "測試",
      "坤上爻",
    );
    expect(result.primary.hexagram.imageName).toBe("坤為地");
    expect(result.movingLine).toBe(6);
    expect(result.movingLineName).toBe("上六");
    expect(result.relating.hexagram.name).toBe("剝卦");
    expect(result.relating.hexagram.imageName).toBe("山地剝");
    expect(result.relating.hexagram.url).toBe("https://www.eee-learning.com/book/neweee23");
  });

  it("names yang and yin lines in classical form", () => {
    expect(yaoName(1, true)).toBe("初九");
    expect(yaoName(2, false)).toBe("六二");
    expect(yaoName(5, true)).toBe("九五");
    expect(yaoName(6, false)).toBe("上六");
  });

  it("flips only the moving line", () => {
    const lines = composeLines(TRIGRAMS[0], TRIGRAMS[3]);
    expect(changeLine(lines, 1)).toEqual([1, 0, 0, 1, 0, 1]);
  });
});

describe("input validation", () => {
  it("accepts three-digit integers from 100 to 999", () => {
    expect(parseThreeDigit("100")).toBe(100);
    expect(parseThreeDigit("999")).toBe(999);
    expect(parseThreeDigit("104")).toBe(104);
  });

  it.each(["0", "99", "001", "1000", "-123", "12a", "", "  ", "10", "1.5"])(
    "rejects invalid number %j",
    (value) => {
      expect(parseThreeDigit(value)).toBeNull();
    },
  );

  it("returns calm Traditional Chinese errors for empty, leading-zero, and non-numeric input", () => {
    const empty = validateCastInput({
      name: "",
      question: "",
      num1: "",
      num2: "99",
      num3: "001",
    });
    expect(empty.ok).toBe(false);
    if (!empty.ok) {
      expect(empty.errors.name).toMatch(/姓名/);
      expect(empty.errors.question).toMatch(/所問/);
      expect(empty.errors.num1).toMatch(/請填寫/);
      expect(empty.errors.num2).toMatch(/三位/);
      expect(empty.errors.num3).toMatch(/0 開頭/);
    }

    const negative = validateCastInput({
      name: "某人",
      question: "某事",
      num1: "-20",
      num2: "1000",
      num3: "abc",
    });
    expect(negative.ok).toBe(false);
    if (!negative.ok) {
      expect(negative.errors.num1).toMatch(/負數/);
      expect(negative.errors.num2).toMatch(/三位/);
      expect(negative.errors.num3).toMatch(/數字/);
    }
  });

  it("rejects a pasted long numeric string instead of silently truncating it", () => {
    expect(parseThreeDigit("100 999")).toBeNull();
    const pasted = validateCastInput({
      name: "某人",
      question: "某事",
      num1: "100 999",
      num2: "107",
      num3: "103",
    });
    expect(pasted.ok).toBe(false);
    if (!pasted.ok) {
      expect(pasted.errors.num1).toMatch(/數字|三位/);
    }
  });
});

describe("independent 64 hexagram standard", () => {
  it("lists 64 unique King Wen entries with padded eee-learning URLs", () => {
    expect(STANDARD_HEXAGRAMS).toHaveLength(64);
    expect(new Set(STANDARD_HEXAGRAMS.map((item) => item.number)).size).toBe(64);
    expect(STANDARD_BY_PAIR.size).toBe(64);
    expect(STANDARD_BY_LINES.size).toBe(64);
  });

  it("matches every implementation hexagram against the independent table", () => {
    for (const expected of STANDARD_HEXAGRAMS) {
      const actual = getHexagram(expected.outer, expected.inner);
      expect(actual.number).toBe(expected.number);
      expect(actual.name).toBe(expected.name);
      expect(actual.imageName).toBe(expected.imageName);
      expect(actual.url).toBe(standardUrl(expected.number));
    }
  });
});

describe("all 384 casting combinations", () => {
  it("casts the correct primary and relating hexagram for every inner, outer, and moving line", () => {
    let checked = 0;

    for (const inner of ALL_IDS) {
      for (const outer of ALL_IDS) {
        for (const movingLine of [1, 2, 3, 4, 5, 6] as const) {
          const expectedPrimary = STANDARD_BY_PAIR.get(`${outer}-${inner}`);
          expect(expectedPrimary).toBeDefined();

          const lines = [
            ...STANDARD_TRIGRAM_LINES[inner],
            ...STANDARD_TRIGRAM_LINES[outer],
          ];
          const changed = [...lines];
          changed[movingLine - 1] = changed[movingLine - 1] === 1 ? 0 : 1;
          const expectedRelating = STANDARD_BY_LINES.get(changed.join(""));
          expect(expectedRelating).toBeDefined();

          const result = castHexagram(
            {
              num1: numberForTrigram(inner),
              num2: numberForTrigram(outer),
              num3: numberForMovingLine(movingLine),
            },
            "測試",
            "全組合",
          );

          expect(result.primary.hexagram.number).toBe(expectedPrimary?.number);
          expect(result.primary.hexagram.name).toBe(expectedPrimary?.name);
          expect(result.primary.hexagram.imageName).toBe(expectedPrimary?.imageName);
          expect(result.primary.hexagram.url).toBe(standardUrl(expectedPrimary!.number));
          expect(result.movingLine).toBe(movingLine);
          expect(result.relating.hexagram.number).toBe(expectedRelating?.number);
          expect(result.relating.hexagram.name).toBe(expectedRelating?.name);
          expect(result.relating.hexagram.imageName).toBe(expectedRelating?.imageName);
          expect(result.relating.hexagram.url).toBe(standardUrl(expectedRelating!.number));
          checked += 1;
        }
      }
    }

    expect(checked).toBe(384);
  });
});

describe("user input escaping", () => {
  it("escapes HTML and attribute payloads in name and question before display", () => {
    const name = `<img src=x onerror="alert(1)">`;
    const question = `"><script>alert('xss')</script>`;
    const prayer = buildPrayer(name, question);
    const escaped = escapeHtml(prayer);

    expect(prayer).toContain(name);
    expect(prayer).toContain(question);
    expect(escaped).not.toContain("<img");
    expect(escaped).not.toContain("<script>");
    expect(escaped).not.toContain('onerror="');
    expect(escaped).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
    expect(escaped).toContain("&quot;&gt;&lt;script&gt;alert(&#39;xss&#39;)&lt;/script&gt;");
  });

  it("keeps ordinary Traditional Chinese names and questions unchanged after escaping", () => {
    expect(escapeHtml("陳大文")).toBe("陳大文");
    expect(escapeHtml("可否出行")).toBe("可否出行");
  });
});
