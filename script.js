"use strict";
// const solarlunar = require("solarlunar");
/* ======================= 共用輔助函式 ======================= */
// 計算各位數字和
function sumDigits(num) {
  return String(num)
    .split("")
    .reduce((acc, d) => acc + Number(d), 0);
}

/*
 * 產生數字的多層加總結果
 * 若數值 n 為單一位數 (<10)，則以雙層格式表示（例如 9 → "09/9", 4 → "04/4"）。
 * 否則依連加過程各層以 "/" 連接。
 */
function getDigitLayers(n) {
  if (n < 10) {
    let s = n.toString();
    return (s.length === 1 ? "0" + s : s) + "/" + s;
  }
  let layers = [n];
  while (layers[layers.length - 1] >= 10) {
    let nextLayer = sumDigits(layers[layers.length - 1]);
    layers.push(nextLayer);
  }
  return layers.join("/");
}

/* ======================= 生命靈數計算函式 ======================= */
// 生命方程式：輸入格式 "YYYY/MM/DD" 或 "YYYY/MM/DD HH:MM"
function ComputeLifeFormula(inputStr) {
  inputStr = inputStr.trim();
  const parts = inputStr.split(" ");
  const datePart = parts[0];
  const dateComponents = datePart.split("/");
  if (dateComponents.length !== 3) {
    throw new Error("日期格式錯誤，請使用 'YYYY/MM/DD' 格式");
  }
  const [year, month, day] = dateComponents;
  // 計算前三階段：老年、中年、青年
  const stage1 = sumDigits(year);
  const stage2 = stage1 + sumDigits(Number(month));
  const stage3 = stage2 + sumDigits(day);
  let result = [
    getDigitLayers(stage1),
    getDigitLayers(stage2),
    getDigitLayers(stage3),
  ];
  // 若有時間部分則計算少年與幼年（影響顯示，不影響其他模組計算）
  if (parts.length >= 2) {
    const timePart = parts[1];
    const timeComponents = timePart.split(":");
    if (timeComponents.length !== 2) {
      throw new Error("時間格式錯誤，請使用 'HH:MM' 格式");
    }
    const [hour, minute] = timeComponents;
    const stage4 = stage3 + sumDigits(hour);
    const stage5 = stage4 + sumDigits(minute);
    result.push(getDigitLayers(stage4));
    result.push(getDigitLayers(stage5));
  }
  return result.join(", ");
}

// 生年數、生月數、生日日數（YMDNumbers），輸出格式："生年數, 生月數, 生日日數"
function YMDNumbers(inputStr) {
  inputStr = inputStr.trim();
  const parts = inputStr.split("/");
  if (parts.length !== 3) {
    throw new Error("日期格式錯誤，請使用 'YYYY/MM/DD' 格式");
  }
  const [year, month, day] = parts;
  const yearVal = sumDigits(year);
  const yearNum = getDigitLayers(yearVal);
  const monthVal = sumDigits(Number(month));
  const monthNum = getDigitLayers(monthVal);
  const dayVal = sumDigits(day);
  const dayNum = getDigitLayers(dayVal);
  return `${yearNum}, ${monthNum}, ${dayNum}`;
}

/* ======================= 輔助函式 ======================= */
// 從多層數字字串（例如 "17/8"）取出最下層數字（若無 "/" 則直接轉換）
function getFinalDigit(str) {
  const parts = str.split("/");
  return parseInt(parts[parts.length - 1], 10);
}

// 取得生日主命數：以原生日計算生命方程式之青年階段，取最下層數字（不補正加1）
function getBirthdayMain(birthInput) {
  const lf = ComputeLifeFormula(birthInput);
  const stages = lf.split(",").map((s) => s.trim());
  if (stages.length < 3) {
    throw new Error("無法計算青年數");
  }
  let youthStage = stages[2];
  return getFinalDigit(youthStage);
}

// 取得替換後日期：傳入原生日字串 "YYYY/MM/DD" 與目標年份 targetYear，例如 2025。
// 若當前日期尚未到達 targetYear/原月/原日，則用 targetYear-1，否則 targetYear。
function getReplacedDate(birthDateStr, targetYear) {
  let parts = birthDateStr.split("/");
  if (parts.length !== 3) {
    throw new Error("輸入日期格式錯誤，請使用 YYYY/MM/DD");
  }
  let [year, month, day] = parts;
  let candidate = new Date(`${targetYear}/${month}/${day}`);
  let today = new Date();
  let replacedYear = candidate > today ? targetYear - 1 : targetYear;
  return (
    replacedYear.toString().padStart(4, "0") +
    "/" +
    month.padStart(2, "0") +
    "/" +
    day.padStart(2, "0")
  );
}

// 產生9年循環數列，起頭數字為生日主命數
function generateNineYearCycle(bdMain) {
  let cycle = [];
  for (let i = 0; i < 9; i++) {
    let num = bdMain + i;
    num = ((num - 1) % 9) + 1;
    cycle.push(num);
  }
  return cycle;
}

/* ======================= 巔峰與挑戰 ======================= */
function computePeakAndChallenge(birthInput) {
  let fullInput =
    birthInput.indexOf(" ") === -1 ? birthInput + " 00:00" : birthInput;
  let datePart = fullInput.split(" ")[0];
  let ymdResult = YMDNumbers(datePart);
  let parts = ymdResult.split(",").map((s) => s.trim());
  if (parts.length !== 3) throw new Error("YMDNumbers 計算錯誤");
  let a1 = getFinalDigit(parts[1]); // 生月
  let a2 = getFinalDigit(parts[2]); // 生日
  let a3 = getFinalDigit(parts[0]); // 生年
  let b1 = reduceToOneDigit(a1 + a2);
  let b2 = reduceToOneDigit(a2 + a3);
  let c = b1 + b2 > 11 ? reduceIfGreaterThan11(b1 + b2) : b1 + b2;
  let d = a1 + a3 > 11 ? reduceIfGreaterThan11(a1 + a3) : a1 + a3;
  let peakValuesStr = `${a1}, ${a2}, ${a3}   ${b1}, ${b2}   ${c}   ${d}`;
  let lf = ComputeLifeFormula(fullInput);
  let stages = lf.split(",").map((s) => s.trim());
  if (stages.length < 3) throw new Error("青年數計算失敗");
  let youthStage = stages[2];
  let youthSecondLayer = youthStage.includes("/")
    ? parseInt(youthStage.split("/")[1])
    : getFinalDigit(youthStage);
  let b1Age = 36 - youthSecondLayer;
  let b2Age = b1Age + 9;
  let cAge = b2Age + 9;
  let dAge = cAge + 9;
  let peakAgesStr = `${b1Age}, ${b2Age}, ${cAge}, ${dAge}`;
  let cb1 = Math.abs(a1 - a2);
  let cb2 = Math.abs(a2 - a3);
  let cc = Math.abs(cb1 - cb2);
  let cd = Math.abs(a1 - a3);
  let challengeValuesStr = `${a1}, ${a2}, ${a3}   ${cb1}, ${cb2}   ${cc}   ${cd}`;
  return `巔峰值：${peakValuesStr}\n巔峰值歲數：${peakAgesStr}\n挑戰值：${challengeValuesStr}`;
}
function reduceToOneDigit(num) {
  while (num >= 10) {
    num = String(num)
      .split("")
      .reduce((acc, d) => acc + Number(d), 0);
  }
  return num;
}
function reduceIfGreaterThan11(num) {
  if (num > 11) {
    let reduced = String(num)
      .split("")
      .reduce((acc, d) => acc + Number(d), 0);
    while (reduced > 11) {
      reduced = String(reduced)
        .split("")
        .reduce((acc, d) => acc + Number(d), 0);
    }
    return reduced;
  } else {
    return num;
  }
}

/* ======================= 溝通模式 ======================= */
function computeCommunicationMode(birthInput) {
  let datePart = birthInput.split(" ")[0];
  let birthDigits = datePart
    .split("/")
    .join("")
    .split("")
    .filter((ch) => ch !== "0");
  let lf = ComputeLifeFormula(birthInput);
  let lfParts = lf.split(",").map((s) => s.trim());
  if (lfParts.length < 3) throw new Error("生命方程式不足以計算青年數");
  let youthStage = lfParts[2];
  let layers = youthStage.split("/");
  let acquiredStr =
    layers.length > 1 ? layers.slice(0, layers.length - 1).join("") : "";
  let mainStr = layers[layers.length - 1];
  let acquiredBits = [];
  for (let ch of acquiredStr) {
    if (ch === "0") continue;
    acquiredBits.push(birthDigits.includes(ch) ? 1 : 0);
  }
  let allAcquiredAreZero =
    acquiredBits.length === 0 || acquiredBits.every((bit) => bit === 0);
  let allAcquiredAreOne =
    acquiredBits.length > 0 && acquiredBits.every((bit) => bit === 1);
  let anyAcquiredZero = acquiredBits.some((bit) => bit === 0);
  let m = birthDigits.includes(mainStr) ? 1 : 0;
  let level = 0;
  let modeName = "";
  if (m === 0) {
    if (allAcquiredAreZero) {
      level = 1;
      modeName = "幼稚園";
    } else if (acquiredBits.length > 0 && anyAcquiredZero) {
      level = 2;
      modeName = "小學生";
    } else if (acquiredBits.length > 0 && allAcquiredAreOne) {
      level = 3;
      modeName = "國中生";
    }
  } else {
    if (allAcquiredAreZero) {
      level = 4;
      modeName = "高中生";
    } else if (acquiredBits.length > 0 && anyAcquiredZero) {
      level = 5;
      modeName = "高中生";
    } else if (acquiredBits.length > 0 && allAcquiredAreOne) {
      let freq = {};
      birthDigits.forEach((ch) => {
        freq[ch] = (freq[ch] || 0) + 1;
      });
      let hasRepeated = Object.values(freq).some((count) => count >= 3);
      if (hasRepeated) {
        level = 6;
        modeName = "碩博生";
      } else {
        level = 7;
        modeName = "社會賢達";
      }
    }
  }
  return `第${level}級：${modeName}`;
}

/* ======================= 九宮格及連線 ======================= */
function computeNineGrid(birthInput, starSign) {
  let datePart = birthInput.split(" ")[0];
  let dateComponents = datePart.split("/");
  if (dateComponents.length !== 3) {
    throw new Error("出生日期格式錯誤，請使用 'YYYY/MM/DD' 格式");
  }
  let rawDateDigits = (
    dateComponents[0] +
    dateComponents[1] +
    dateComponents[2]
  )
    .split("")
    .filter((ch) => ch !== "0");
  let circleCounts = {};
  for (let d = 1; d <= 9; d++) circleCounts[d] = 0;
  rawDateDigits.forEach((ch) => {
    let num = parseInt(ch, 10);
    if (num >= 1 && num <= 9) circleCounts[num]++;
  });
  let ymdResult = YMDNumbers(datePart);
  let ymdParts = ymdResult.split(",").map((s) => s.trim());
  if (ymdParts.length !== 3) throw new Error("YMDNumbers 計算錯誤");
  let dayLower = getFinalDigit(ymdParts[2]);
  dayLower
    .toString()
    .split("")
    .forEach((ch) => {
      let num = parseInt(ch, 10);
      if (num >= 1 && num <= 9) circleCounts[num]++;
    });
  const starMap = {
    牡羊: 1,
    金牛: 2,
    雙子: 3,
    巨蟹: 4,
    獅子: 5,
    處女: 6,
    天秤: 7,
    天蠍: 8,
    射手: 9,
    魔羯: 1,
    水瓶: 2,
    雙魚: 3,
  };
  let starKey = starSign.replace("座", "").trim();
  let starNum = starMap[starKey];
  if (starNum === undefined) throw new Error("不明的星座：" + starSign);
  circleCounts[starNum]++;
  let lf = ComputeLifeFormula(birthInput);
  let lfParts = lf.split(",").map((s) => s.trim());
  if (lfParts.length < 3) throw new Error("生命方程式不足以計算青年數");
  let youthStage = lfParts[2];
  let firstLayer = youthStage.split("/")[0];
  let triangleCounts = {};
  for (let d = 1; d <= 9; d++) triangleCounts[d] = 0;
  firstLayer.split("").forEach((ch) => {
    let num = parseInt(ch, 10);
    if (num >= 1 && num <= 9) triangleCounts[num]++;
  });
  let squareStr = youthStage.split("/").pop();
  let squareCounts = {};
  for (let d = 1; d <= 9; d++) squareCounts[d] = 0;
  squareStr.split("").forEach((ch) => {
    let num = parseInt(ch, 10);
    if (num >= 1 && num <= 9) squareCounts[num]++;
  });
  let totalCounts = {};
  for (let d = 1; d <= 9; d++) {
    totalCounts[d] =
      (circleCounts[d] || 0) +
      (triangleCounts[d] || 0) +
      (squareCounts[d] || 0);
  }
  let gridLines = [];
  gridLines.push("數字 圓形 三角形 正方形");
  for (let d = 1; d <= 9; d++) {
    let c = circleCounts[d] || 0;
    let t = triangleCounts[d] || 0;
    let s = squareCounts[d] || 0;
    if (c === 0 && t === 0 && s === 0) continue;
    gridLines.push(`${d}\t ${c}\t  ${t}\t\t${s}`);
  }
  const connections = [
    { group: [2, 4], label: "靈巧線" },
    { group: [2, 6], label: "和平線" },
    { group: [4, 8], label: "責任線/穩定線/工作模範線" },
    { group: [6, 8], label: "圓融線/誠懇線/親切誠實線" },
    { group: [1, 2, 3], label: "藝術線/才藝線/獨立線/主導線" },
    { group: [4, 5, 6], label: "組織線/治療線/秩序線" },
    { group: [7, 8, 9], label: "貴人線/權力線" },
    { group: [3, 5, 7], label: "影響線/人緣線" },
    { group: [1, 4, 7], label: "務實線/錢財線/安全線/物質線" },
    { group: [2, 5, 8], label: "感情線/表達線" },
    { group: [1, 5, 9], label: "事業線/自由線" },
    { group: [3, 6, 9], label: "智力線/智慧線/創意線" },
  ];
  let connectionLines = [];
  for (let conn of connections) {
    if (
      conn.group.every((digit) => totalCounts[digit] && totalCounts[digit] > 0)
    ) {
      connectionLines.push(conn.group.join(", ") + " → " + conn.label);
    }
  }
  return gridLines.join("\n") + "\n\n" + connectionLines.join("\n");
}

/* ======================= 流年 ======================= */
function computeFlowYear(birthInput) {
  let birthDatePart = birthInput.split(" ")[0];
  let parts = birthDatePart.split("/");
  if (parts.length !== 3) throw new Error("生日格式錯誤，請使用 YYYY/MM/DD");
  let [origYear, origMonthStr, origDayStr] = parts;
  let origMonth = parseInt(origMonthStr, 10);
  const targetYear = 2025;
  let replacedDate = getReplacedDate(birthDatePart, targetYear);
  let lfReplaced = ComputeLifeFormula(replacedDate);
  let stagesReplaced = lfReplaced.split(",").map((s) => s.trim());
  if (stagesReplaced.length < 3) throw new Error("青年數計算失敗");
  let flowYouth = stagesReplaced[2];
  let flowMainDigit = getFinalDigit(flowYouth);
  let bdMain = getBirthdayMain(birthInput);
  let cycle = generateNineYearCycle(bdMain);
  let pos = cycle.indexOf(flowMainDigit);
  if (pos === -1) throw new Error("流年主命數在九年循環中未找到");
  let position = pos + 1;
  let cycleStr = "[" + cycle.join(", ") + "]";
  return "流年三角形:" + cycleStr + " 位置" + position + "，走" + flowYouth;
}

/* ======================= 太陽／月亮星座 ======================= */
function getSunSign(date) {
  let month = date.getMonth() + 1;
  let day = date.getDate();
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return "水瓶";
  else if ((month === 2 && day >= 19) || (month === 3 && day <= 20))
    return "雙魚";
  else if ((month === 3 && day >= 21) || (month === 4 && day <= 19))
    return "牡羊";
  else if ((month === 4 && day >= 20) || (month === 5 && day <= 20))
    return "金牛";
  else if ((month === 5 && day >= 21) || (month === 6 && day <= 20))
    return "雙子";
  else if ((month === 6 && day >= 21) || (month === 7 && day <= 22))
    return "巨蟹";
  else if ((month === 7 && day >= 23) || (month === 8 && day <= 22))
    return "獅子";
  else if ((month === 8 && day >= 23) || (month === 9 && day <= 22))
    return "處女";
  else if ((month === 9 && day >= 23) || (month === 10 && day <= 22))
    return "天秤";
  else if ((month === 10 && day >= 23) || (month === 11 && day <= 21))
    return "天蠍";
  else if ((month === 11 && day >= 22) || (month === 12 && day <= 21))
    return "射手";
  else if ((month === 12 && day >= 22) || (month === 1 && day <= 19))
    return "魔羯";
  return "";
}

/* ======================= 國曆轉農曆 ======================= */
function convertToLunar(birthDateStr) {
  let [year, month, day] = birthDateStr.split("/").map(Number);
  let lunarObj = solarlunar.solar2lunar(year, month, day);
  return `${lunarObj.lYear}/${lunarObj.lMonth}/${lunarObj.lDay}`;
}

function normalizeDate(str) {
  const [yyyy, mm, dd] = str.split("-");
  return `${yyyy}/${mm}/${dd}`;
}

function runCalculator(params) {
  const name = params.name || "匿名";
  const birthdate = params.birthdate ?? "";
  const birthtime = params.birthtime ?? "";
  const birthplace = params.birthplace ?? "";
  const moonSign = params.moonSign ?? "";

  const gregDateStr = normalizeDate(birthdate);
  const timeStr = birthtime;
  const city = birthplace;
  const fullGregorian = gregDateStr + " " + timeStr;

  const safeSetText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.innerText = text;
  };

  const safeSetHTML = (id, html) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  };

  try {
    const sunSign = getSunSign(new Date(fullGregorian));
    safeSetText("solarBirth", fullGregorian + " " + city);
    safeSetText("sunSign", sunSign);
    safeSetText("dayCommunication", computeCommunicationMode(fullGregorian));
    safeSetText("dayLifeFormula", ComputeLifeFormula(fullGregorian));
    safeSetText("dayLifeStage", YMDNumbers(gregDateStr));

    const gridText = computeNineGrid(fullGregorian, sunSign);
    const [tablePart, ...connectionLines] = gridText.trim().split("\n\n");
    safeSetHTML("dayGrid", convertGridToHTML(tablePart));
    safeSetText("dayConnections", connectionLines.join("\n\n"));

    safeSetText("dayPeak", computePeakAndChallenge(fullGregorian));
    safeSetText("dayFlowYear", computeFlowYear(fullGregorian));

    const lunarDateStr = convertToLunar(gregDateStr);
    safeSetText("lunarBirth", lunarDateStr);
    const fullLunar = lunarDateStr + " " + timeStr;

    safeSetText("moonSignOutput", moonSign); // 顯示月亮星座在正確位置
    safeSetText("nightCommunication", computeCommunicationMode(fullLunar));
    safeSetText("nightLifeFormula", ComputeLifeFormula(fullLunar));
    safeSetText("nightLifeStage", YMDNumbers(lunarDateStr));

    const nightGrid = computeNineGrid(fullLunar, moonSign);
    const [nightTable, ...nightConnections] = nightGrid.trim().split("\n\n");
    safeSetHTML("nightGrid", convertGridToHTML(nightTable));
    safeSetText("nightConnections", nightConnections.join("\n\n"));

    safeSetText("nightPeak", computePeakAndChallenge(fullLunar));
    safeSetText("nightFlowYear", computeFlowYear(lunarDateStr));
  } catch (e) {
    console.error("runCalculator 錯誤：", e);
    const errorOutput = document.getElementById("errorOutput");
    if (errorOutput) errorOutput.innerText = "錯誤：" + e.message;
  }
}

function convertGridToHTML(gridText) {
  const [header, ...lines] = gridText.trim().split("\n");
  const tableRows = lines
    .filter((line) => line.trim())
    .map((line) => {
      const cells = line
        .split(/\s+/)
        .map((c) => `<td>${c}</td>`)
        .join("");
      return `<tr>${cells}</tr>`;
    })
    .join("");
  return (
    `<table border="1" cellpadding="6" style="border-collapse: collapse; width: 100%;">` +
    `<thead><tr><th>數字</th><th>圓形</th><th>三角形</th><th>正方形</th></tr></thead>` +
    `<tbody>${tableRows}</tbody></table>`
  );
}

window.addEventListener("DOMContentLoaded", function () {
  const params = Object.fromEntries(
    new URLSearchParams(window.location.search)
  );
  if (Object.keys(params).length > 0) {
    runCalculator(params);
  }
});
