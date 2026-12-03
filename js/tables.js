// 表だけを受け持つファイル（地方・空の色・気持ち）。値はすべて仮。久末さんの直しはここだけ書き換える。

// 9つの地方と代表の町（緯度・経度は仮の値。沖縄は 12/3 久末さんの決定で9つ目）
export const REGIONS = [
  { id: "hokkaido", name: "北海道", town: "札幌", lat: 43.06, lon: 141.35 },
  { id: "tohoku",   name: "東北",   town: "仙台", lat: 38.27, lon: 140.87 },
  { id: "kanto",    name: "関東",   town: "東京", lat: 35.69, lon: 139.69 },
  { id: "chubu",    name: "中部",   town: "名古屋", lat: 35.18, lon: 136.91 },
  { id: "kinki",    name: "近畿",   town: "大阪", lat: 34.69, lon: 135.50 },
  { id: "chugoku",  name: "中国",   town: "広島", lat: 34.40, lon: 132.46 },
  { id: "shikoku",  name: "四国",   town: "高松", lat: 34.34, lon: 134.05 },
  { id: "kyushu",   name: "九州",   town: "福岡", lat: 33.59, lon: 130.40 },
  { id: "okinawa",  name: "沖縄",   town: "那覇", lat: 26.21, lon: 127.68 },
];

// 空の色（weather_code の範囲 → 天気の名前と、昼・夜の色。上の色と下の色で空のグラデーションにする）
export const SKIES = [
  { key: "clear",   name: "晴れ",   codes: [0, 1],
    day: ["#8ec9ee", "#dcf0fa"], night: ["#1b2a4e", "#3a4f7a"] },
  { key: "cloudy",  name: "くもり", codes: [2, 3],
    day: ["#c3ccd4", "#eef1f3"], night: ["#2f3a4d", "#4a5568"] },
  { key: "fog",     name: "霧",     codes: [45, 48],
    day: ["#e3e1dc", "#f6f5f1"], night: ["#5e5a6e", "#8a8598"] },
  { key: "rain",    name: "雨",     codes: [51,53,55,56,57,61,63,65,66,67,80,81,82],
    day: ["#7d93a8", "#bccad6"], night: ["#1f3347", "#36506a"] },
  { key: "snow",    name: "雪",     codes: [71,73,75,77,85,86],
    day: ["#d6e6f2", "#f7fbfe"], night: ["#5f6f80", "#8c9aa8"] },
  { key: "thunder", name: "雷",     codes: [95,96,99],
    day: ["#5a5f66", "#8b9097"], night: ["#2e2540", "#4b3f63"] },
];

// 朝焼け・夕焼け（日の出・日の入りの前後 45分。晴れ・くもりのときだけ茜色にする。12/3 久末さんの決定）
export const GLOW_MIN = 45;
export const GLOW_KEYS = ["clear", "cloudy"];
export const GLOW = {
  morning: { name: "朝焼け", colors: ["#e9a48f", "#fbe1c6"] },
  evening: { name: "夕焼け", colors: ["#b7495a", "#f2b07c"] },
};

// API が止まったときの、やわらかい既定の空
export const DEFAULT_SKY = { key: "unknown", name: "", day: ["#b9d3e3", "#eef5f9"], night: ["#2c3b58", "#4a5a78"] };

// 気持ち8つ（プルチック）。円の並びは、向かい合うものが反対どうし（うれしい⇔かなしい など）
// mark: true は「言葉を久末さんに決めてもらう」印
export const FEELINGS = [
  { key: "joy",          en: "joy",          word: "うれしい",   color: "山吹色", hex: "#F8B500" },
  { key: "trust",        en: "trust",        word: "ほっとする", color: "若竹色", hex: "#68BE8D" },
  { key: "fear",         en: "fear",         word: "こわい",     color: "常磐色", hex: "#007B43", mark: true },
  { key: "surprise",     en: "surprise",     word: "びっくり",   color: "空色",   hex: "#A0D8EF" },
  { key: "sadness",      en: "sadness",      word: "かなしい",   color: "藍色",   hex: "#165E83" },
  { key: "disgust",      en: "disgust",      word: "いや",       color: "菫色",   hex: "#7058A3", mark: true },
  { key: "anger",        en: "anger",        word: "むっとする", color: "茜色",   hex: "#B7282E", mark: true },
  { key: "anticipation", en: "anticipation", word: "わくわく",   color: "蜜柑色", hex: "#F08300" },
];

// ほかの国のことば（仮：フランス語に固定）
export const LANG = { code: "fr", name: "フランス語" };
