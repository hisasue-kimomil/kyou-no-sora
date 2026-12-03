// 画面の動きを受け持つファイル
// 表は tables.js、外の API は api.js、保存は store.js だけが受け持つ。

import { REGIONS, FEELINGS, LANG } from "./tables.js";
import { getSky, getScheme, translate } from "./api.js";
import { addEntry, watchEntries, storeMode } from "./store.js";

const REGION_KEY = "kyou-no-sora-region";
const WAIT_MS = 1600;   // 預けてから、しおりがマス目に入るまでの間（課題4の「…」と同じ考え方）

let region = null;      // 選んだ地方
let sky = null;         // 今の空
let feeling = null;     // 選んだ気持ち
let scheme = [];        // なじむ色（The Color API）
let schemeFor = null;   // どの気持ちの色の分か（選び直しの取り違えを防ぐ）

// ---------- ① 地方 ----------
function showRegionView() {
  $("#forestView").prop("hidden", true);
  $("#regionView").prop("hidden", false);
  const box = $("#regions").empty();
  REGIONS.forEach((r) => {
    const b = $("<button type='button'>").text(r.name);
    b.append($("<span>").text(r.town + "の空"));
    if (region && region.id === r.id) b.addClass("on");
    b.on("click", () => {
      localStorage.setItem(REGION_KEY, r.id);
      region = r;
      showForestView();
    });
    box.append(b);
  });
}

// ---------- ② 森と空 ----------
async function showForestView() {
  $("#regionView").prop("hidden", true);
  $("#forestView").prop("hidden", false);
  $("#skyDate").text(todayText(new Date()));
  $("#skyLine").text(region.town + "の空を見ています…");

  sky = await getSky(region);
  paintSky(sky);
  paintPreview();
}

function paintSky(s) {
  $("#sky")
    .css("background", `linear-gradient(180deg, ${s.colors[0]} 0%, ${s.colors[1]} 100%)`)
    .toggleClass("night", !s.isDay && !s.glow);
  if (s.ok) {
    const t = s.temp == null ? "" : `　${s.temp}℃`;
    const g = s.glow ? `（${s.glow}）` : "";
    $("#skyLine").text(`${region.town}の空・${s.name}${g}${t}`);
  } else {
    $("#skyLine").text(`${region.town}の空は、いま見えませんでした`);
  }
}

// ---------- ③ 気持ちの円 ----------
function drawWheel() {
  const R = 106;   // 円の半径
  FEELINGS.forEach((f, i) => {
    const a = (i * 45 - 90) * Math.PI / 180;
    const b = $("<button type='button' class='feel'>")
      .css({
        left: 140 + R * Math.cos(a) + "px",
        top: 140 + R * Math.sin(a) + "px",
        "--c": f.hex,
        "--on": isDark(f.hex) ? "#fff" : "#12304a",
      })
      .text(f.word)
      .attr("data-key", f.key);
    if (f.mark) b.append($("<span class='mark'>").text("言葉は仮"));
    b.on("click", () => chooseFeeling(f, b));
    $("#wheel").append(b);
  });
}

async function chooseFeeling(f, btn) {
  feeling = f;
  $(".feel").removeClass("on");
  btn.addClass("on");
  $("#centerWord").text(f.word);
  $("#centerColor").text(f.color);
  $("#deposit").prop("disabled", false);
  scheme = [];
  schemeFor = f.key;
  paintPreview();

  const colors = await getScheme(f.hex);
  if (schemeFor !== f.key) return;   // その間に選び直されたら使わない
  scheme = colors;
  paintPreview();
}

// しおりの見本と、なじむ色
function paintPreview() {
  const el = $("#previewShiori");
  paintShiori(el, {
    skyColors: sky ? sky.colors : null,
    feelingHex: feeling ? feeling.hex : null,
    scheme,
  });
  const box = $("#scheme").empty();
  scheme.forEach((c) => box.append($("<i>").css("background", c).attr("title", c)));
  if (feeling) {
    $("#previewLine").text(`${sky && sky.ok ? sky.name + "の空" : "きょうの空"}と、${feeling.color}。`);
  }
}

function paintShiori(el, e) {
  el.find(".s-sky").css("background",
    e.skyColors ? `linear-gradient(180deg, ${e.skyColors[0]}, ${e.skyColors[1]})` : "");
  el.find(".s-feel").css("background", e.feelingHex || "");
  const band = el.find(".s-band").empty();
  (e.scheme || []).forEach((c) => band.append($("<b>").css("background", c)));
}

// ---------- ④⑤ 預ける ----------
async function deposit() {
  if (!feeling) return;
  const btn = $("#deposit").prop("disabled", true);
  const f = feeling;
  const note = $("#hitokoto").val().trim();

  // 待っている間、マス目の先頭に「…」を置く
  const wait = $("<div class='card wait'><div class='inner'>…</div></div>");
  $("#shelf").prepend(wait);
  $("#empty").hide();

  const [foreign] = await Promise.all([
    translate(f.en, LANG.code),
    new Promise((r) => setTimeout(r, WAIT_MS)),
  ]);

  const entry = {
    region: region.id,
    regionName: region.name,
    town: region.town,
    sky: sky ? { code: sky.code, isDay: sky.isDay, temp: sky.temp, key: sky.key, name: sky.name, glow: sky.glow } : null,
    skyColors: sky ? sky.colors : null,
    feeling: f.key,
    feelingHex: f.hex,
    scheme: scheme.slice(),
    foreign: { lang: LANG.code, langName: LANG.name, en: f.en, text: foreign },
    hitokoto: note,
    at: new Date().toISOString(),
  };

  wait.remove();
  try {
    await addEntry(entry);
  } catch (e) {
    // 保存できなかったとき：選んだ気持ちとひとことは残し、もう一度押せるようにする
    $("#saveError").text("保存できませんでした。もう一度［預ける］を押してください。").prop("hidden", false);
    if (!$("#shelf .card").length) $("#empty").show();
    btn.prop("disabled", false);
    return;
  }
  $("#saveError").prop("hidden", true);

  // 次の1枚のために、選んだものを戻す
  $("#hitokoto").val("");
  feeling = null;
  scheme = [];
  $(".feel").removeClass("on");
  $("#centerWord").text("えらんでください");
  $("#centerColor").text("");
  $("#previewLine").text("空の色と、きもちの色で、1枚のしおりになります。");
  paintPreview();
  btn.prop("disabled", true);
}

// ---------- ⑥ マス目 ----------
function addCard(key, e) {
  // 預けた直後（10秒以内）の1枚だけ、ふわっと入れる。開いたときの過去の分は動かさない
  const isNew = Date.now() - Date.parse(e.at) < 10000;
  if ($(`#shelf [data-key='${key}']`).length) return;
  const f = FEELINGS.find((x) => x.key === e.feeling) || {};
  const card = $("<div class='card'>").attr("data-key", key);
  const inner = $("<div class='inner'>");

  const front = $("<div class='front'>");
  const sh = $("<div class='shiori'><div class='s-sky'></div><div class='s-band'></div><div class='s-feel'></div><i class='hole'></i></div>");
  paintShiori(sh, e);
  front.append(sh);

  // 裏：日付・空・ことば・ひとこと（書かれた文字は .text() で入れる）
  const back = $("<div class='back'>");
  back.append($("<div class='b-date'>").text(todayText(new Date(e.at))));
  const skyText = e.sky && e.sky.name
    ? `${e.town}・${e.sky.name}${e.sky.temp == null ? "" : " " + e.sky.temp + "℃"}`
    : `${e.town}の空`;
  back.append($("<div>").text(skyText));
  back.append($("<div class='b-word'>").text(f.word || e.feeling));
  back.append($("<div>").text(f.color || ""));
  const fw = e.foreign && e.foreign.text ? e.foreign.text : (e.foreign ? e.foreign.en : "");
  const fl = e.foreign && e.foreign.text ? `（${e.foreign.langName}）` : "（英語）";
  back.append($("<div class='b-foreign'>").text(fw + fl));
  if (e.hitokoto) back.append($("<div class='b-note'>").text(e.hitokoto));

  inner.append(front, back);
  card.append(inner);
  card.on("click", () => card.toggleClass("flip"));
  if (isNew) card.addClass("arrive");
  $("#shelf").prepend(card);
  $("#empty").hide();
}

// ---------- 小さな道具 ----------
function todayText(d) {
  const w = "日月火水木金土"[d.getDay()];
  return `${d.getMonth() + 1}月${d.getDate()}日（${w}）`;
}

function isDark(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return (r * 299 + g * 587 + b * 114) / 1000 < 150;
}

// ---------- はじめ ----------
$(async function () {
  $("#mode").text(storeMode() === "firebase" ? "保存先：Firebase" : "保存先：このブラウザの中（ほかの人には見えません）");
  drawWheel();
  $("#changeRegion").on("click", showRegionView);
  $("#deposit").on("click", deposit);

  await watchEntries((key, entry) => addCard(key, entry));

  const saved = REGIONS.find((r) => r.id === localStorage.getItem(REGION_KEY));
  if (saved) {
    region = saved;
    showForestView();
  } else {
    showRegionView();
  }
});
