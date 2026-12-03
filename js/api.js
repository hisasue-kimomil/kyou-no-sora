// 外の API を呼ぶことだけを受け持つファイル（3つとも鍵は要らない）
// 講義（天気予報アプリ）と同じく jQuery の $.ajax で呼ぶ。
// 外に送るのは「地方の緯度・経度」「色の番号」「決まった気持ちのことば（英語）」だけ。ひとことは送らない。

import { SKIES, DEFAULT_SKY, GLOW, GLOW_MIN, GLOW_KEYS } from "./tables.js";

const SKY_CACHE = "kyou-no-sora-sky";
const SKY_KEEP_MS = 30 * 60 * 1000;   // 30分は呼び直さない

// ① Open-Meteo：今の空（天気の番号・昼か夜か・気温）
export function getSky(region) {
  const cached = readSkyCache(region.id);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve) => {
    $.ajax({
      url: "https://api.open-meteo.com/v1/forecast",
      dataType: "json",
      data: {
        latitude: region.lat,
        longitude: region.lon,
        current: "weather_code,is_day,temperature_2m",
        daily: "sunrise,sunset",
        forecast_days: 1,
        timezone: "Asia/Tokyo",
      },
      timeout: 8000,
    })
      .done((res) => {
        const c = res.current;
        const glow = glowOf(c.time, res.daily);
        const sky = toSky(c.weather_code, c.is_day === 1, c.temperature_2m, glow);
        writeSkyCache(region.id, sky);
        resolve(sky);
      })
      .fail(() => resolve(toSky(null, isDayByClock(), null)));   // 止まったら既定の空
  });
}

// 天気の番号から、空の名前と色を決める
export function toSky(code, isDay, temp, glow) {
  const row = SKIES.find((s) => s.codes.includes(code)) || DEFAULT_SKY;
  const g = glow && GLOW_KEYS.includes(row.key) ? GLOW[glow] : null;
  return {
    ok: row !== DEFAULT_SKY,
    key: row.key,
    name: row.name,
    glow: g ? g.name : null,     // 朝焼け・夕焼けのときだけ名前が入る
    code,
    isDay,
    temp: temp == null ? null : Math.round(temp),
    colors: g ? g.colors : (isDay ? row.day : row.night),
  };
}

// 今が日の出・日の入りの前後かどうか（時刻はどれも Open-Meteo が返す、その町の時刻の文字）
function glowOf(now, daily) {
  if (!now || !daily || !daily.sunrise || !daily.sunset) return null;
  const t = Date.parse(now);
  const near = (s) => Math.abs(t - Date.parse(s)) <= GLOW_MIN * 60 * 1000;
  if (near(daily.sunrise[0])) return "morning";
  if (near(daily.sunset[0])) return "evening";
  return null;
}

function isDayByClock() {
  const h = new Date().getHours();
  return h >= 6 && h < 18;
}

function readSkyCache(regionId) {
  try {
    const c = JSON.parse(localStorage.getItem(SKY_CACHE));
    if (c && c.regionId === regionId && Date.now() - c.at < SKY_KEEP_MS) return c.sky;
  } catch (e) { /* 読めなければ呼び直す */ }
  return null;
}

function writeSkyCache(regionId, sky) {
  localStorage.setItem(SKY_CACHE, JSON.stringify({ regionId, at: Date.now(), sky }));
}

// ② The Color API：気持ちの色の濃淡を3つ（monochrome。12/3 久末さんの決定で analogic から替えた）
export function getScheme(hex) {
  return new Promise((resolve) => {
    $.ajax({
      url: "https://www.thecolorapi.com/scheme",
      dataType: "json",
      data: { hex: hex.replace("#", ""), mode: "monochrome", count: 3 },
      timeout: 8000,
    })
      .done((res) => resolve((res.colors || []).map((c) => c.hex.value)))
      .fail(() => resolve([]));   // 止まったら自前の色だけで作る
  });
}

// ③ MyMemory：気持ちのことば（英語）をほかの国の言葉に
export function translate(enWord, langCode) {
  return new Promise((resolve) => {
    $.ajax({
      url: "https://api.mymemory.translated.net/get",
      dataType: "json",
      data: { q: enWord, langpair: "en|" + langCode },
      timeout: 8000,
    })
      .done((res) => {
        const t = res && res.responseData && res.responseData.translatedText;
        resolve(t ? String(t).toLowerCase() : null);
      })
      .fail(() => resolve(null));   // 止まったら英語だけを添える
  });
}
