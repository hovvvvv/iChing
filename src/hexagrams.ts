import type { TrigramId } from "./trigrams";

export interface Hexagram {
  number: number;
  /** Display name including 卦, e.g. 晉卦. */
  name: string;
  /** Image name, e.g. 火地晉. */
  imageName: string;
  outer: TrigramId;
  inner: TrigramId;
  url: string;
}

function hex(
  number: number,
  name: string,
  imageName: string,
  outer: TrigramId,
  inner: TrigramId,
): Hexagram {
  return {
    number,
    name,
    imageName,
    outer,
    inner,
    url: `https://www.eee-learning.com/book/neweee${String(number).padStart(2, "0")}`,
  };
}

/**
 * King Wen sequence keyed by (outer, inner) Earlier Heaven remainders.
 * Names follow eee-learning Traditional Chinese titles.
 */
export const HEXAGRAMS: readonly Hexagram[] = [
  hex(1, "乾卦", "乾為天", 1, 1),
  hex(2, "坤卦", "坤為地", 0, 0),
  hex(3, "屯卦", "水雷屯", 6, 4),
  hex(4, "蒙卦", "山水蒙", 7, 6),
  hex(5, "需卦", "水天需", 6, 1),
  hex(6, "訟卦", "天水訟", 1, 6),
  hex(7, "師卦", "地水師", 0, 6),
  hex(8, "比卦", "水地比", 6, 0),
  hex(9, "小畜卦", "風天小畜", 5, 1),
  hex(10, "履卦", "天澤履", 1, 2),
  hex(11, "泰卦", "地天泰", 0, 1),
  hex(12, "否卦", "天地否", 1, 0),
  hex(13, "同人卦", "天火同人", 1, 3),
  hex(14, "大有卦", "火天大有", 3, 1),
  hex(15, "謙卦", "地山謙", 0, 7),
  hex(16, "豫卦", "雷地豫", 4, 0),
  hex(17, "隨卦", "澤雷隨", 2, 4),
  hex(18, "蠱卦", "山風蠱", 7, 5),
  hex(19, "臨卦", "地澤臨", 0, 2),
  hex(20, "觀卦", "風地觀", 5, 0),
  hex(21, "噬嗑卦", "火雷噬嗑", 3, 4),
  hex(22, "賁卦", "山火賁", 7, 3),
  hex(23, "剝卦", "山地剝", 7, 0),
  hex(24, "復卦", "地雷復", 0, 4),
  hex(25, "無妄卦", "天雷無妄", 1, 4),
  hex(26, "大畜卦", "山天大畜", 7, 1),
  hex(27, "頤卦", "山雷頤", 7, 4),
  hex(28, "大過卦", "澤風大過", 2, 5),
  hex(29, "坎卦", "坎為水", 6, 6),
  hex(30, "離卦", "離為火", 3, 3),
  hex(31, "咸卦", "澤山咸", 2, 7),
  hex(32, "恒卦", "雷風恒", 4, 5),
  hex(33, "遯卦", "天山遯", 1, 7),
  hex(34, "大壯卦", "雷天大壯", 4, 1),
  hex(35, "晉卦", "火地晉", 3, 0),
  hex(36, "明夷卦", "地火明夷", 0, 3),
  hex(37, "家人卦", "風火家人", 5, 3),
  hex(38, "睽卦", "火澤睽", 3, 2),
  hex(39, "蹇卦", "水山蹇", 6, 7),
  hex(40, "解卦", "雷水解", 4, 6),
  hex(41, "損卦", "山澤損", 7, 2),
  hex(42, "益卦", "風雷益", 5, 4),
  hex(43, "夬卦", "澤天夬", 2, 1),
  hex(44, "姤卦", "天風姤", 1, 5),
  hex(45, "萃卦", "澤地萃", 2, 0),
  hex(46, "升卦", "地風升", 0, 5),
  hex(47, "困卦", "澤水困", 2, 6),
  hex(48, "井卦", "水風井", 6, 5),
  hex(49, "革卦", "澤火革", 2, 3),
  hex(50, "鼎卦", "火風鼎", 3, 5),
  hex(51, "震卦", "震為雷", 4, 4),
  hex(52, "艮卦", "艮為山", 7, 7),
  hex(53, "漸卦", "風山漸", 5, 7),
  hex(54, "歸妹卦", "雷澤歸妹", 4, 2),
  hex(55, "豐卦", "雷火豐", 4, 3),
  hex(56, "旅卦", "火山旅", 3, 7),
  hex(57, "巽卦", "巽為風", 5, 5),
  hex(58, "兌卦", "兌為澤", 2, 2),
  hex(59, "渙卦", "風水渙", 5, 6),
  hex(60, "節卦", "水澤節", 6, 2),
  hex(61, "中孚卦", "風澤中孚", 5, 2),
  hex(62, "小過卦", "雷山小過", 4, 7),
  hex(63, "既濟卦", "水火既濟", 6, 3),
  hex(64, "未濟卦", "火水未濟", 3, 6),
];

const HEXAGRAM_BY_TRIGRAMS = new Map<string, Hexagram>(
  HEXAGRAMS.map((item) => [`${item.outer}-${item.inner}`, item]),
);

export function getHexagram(outer: TrigramId, inner: TrigramId): Hexagram {
  const found = HEXAGRAM_BY_TRIGRAMS.get(`${outer}-${inner}`);
  if (!found) {
    throw new Error(`No hexagram for outer=${outer}, inner=${inner}`);
  }
  return found;
}

export function formatHexagram(hexagram: Hexagram): string {
  return `${hexagram.name}（${hexagram.imageName}）`;
}
