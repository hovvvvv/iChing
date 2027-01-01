import { describe, expect, it } from "vitest";
import { HEXAGRAMS, getHexagram } from "./hexagrams";
import { TRIGRAMS, type TrigramId } from "./trigrams";
import {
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
import { parseThreeDigit, validateCastInput } from "./validation";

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
});
