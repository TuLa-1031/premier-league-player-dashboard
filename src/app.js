"use strict";

const DATA = window.DASHBOARD_DATA;
if (!DATA) throw new Error("Missing src/data.js - run: python3 scripts/build_data.py");

const GROUPS = [
  {
    before: "total_distance",
    title: {
      vi: "Quãng đường & chạy cường độ cao",
      en: "Distance & high-intensity running",
    },
  },
  {
    before: "sprint_distance",
    title: {
      vi: "Bứt tốc",
      en: "Sprinting",
    },
  },
  {
    before: "high_accelerations",
    title: {
      vi: "Tăng/giảm tốc, tốc độ tối đa & hồi phục",
      en: "Acceleration, deceleration, speed & recovery",
    },
  },
];

// A small dead-band keeps noise-level differences from being read as
// "above" or "below" a player's own normal.
const STATUS_THRESHOLD = 0.05;

const STRINGS = {
  en: {
    pageTitle: (player) => `Match Debrief · ${player}`,
    skip: "Skip to the metrics",
    minutesChip: (minutes) => `${minutes} mins`,
    snapshotKicker: "Self-comparison",
    snapshotTitle: "metrics above your own average",
    snapshotAria: (above, around, below, total) =>
      `${above} above, ${around} around and ${below} below your own average across ${total} metrics`,
    legendAbove: "above avg",
    legendAround: "around avg",
    legendBelow: "below avg",
    insightsAria: "Quick read from this match",
    spotKicker: "Standout",
    viewDetail: "View details",
    bestAmong: (total) => `Your highest in ${total} matches`,
    spotFallback: (rank, total) => `Ranked ${rank}/${total} across your matches`,
    teamKicker: "Team lens",
    youShort: "You",
    teamShort: "Team",
    duoAria: (pRank, pTotal, tRank, tTotal) =>
      `You ranked ${pRank} of ${pTotal}; the team ranked ${tRank} of ${tTotal}`,
    teamBelowText: (teamRank, teamTotal) =>
      `You were below your usual level, yet the team ranked No. ${teamRank} of ${teamTotal} on this metric.`,
    teamGeneralText: (teamRank, teamTotal) =>
      `The team ranked No. ${teamRank} of ${teamTotal} matches on this metric.`,
    metricsTitle: "Break down your match",
    layerLabel: "Data layers",
    sizeHint: "Bigger dot = closer to this match",
    thisMatch: "This match",
    previous: "Previous 5",
    rest: "Rest of season",
    colMetric: "Metric",
    matchTotal: "Match total",
    playerRank: "Your rank",
    teamRank: "Team rank",
    ofMatches: (total) => `of ${total} matches`,
    recoveryNote: "Lower is better · right = better",
    statusAboveLong: "Above your average",
    statusAroundLong: "Around your average",
    statusBelowLong: "Below your average",
    rowAria: (name, value, status, pRank, pTotal, tRank, tTotal) =>
      `${name}: ${value}. ${status}. Your rank ${pRank} of ${pTotal}; team rank ${tRank} of ${tTotal}. Open details.`,
    groupCount: (count) => `${count} metrics`,
    groupLabel: (index, title) => `Group ${index} · ${title}`,
    sheetEyebrow: "Metric detail",
    close: "Close",
    sheetSub: (minutes) => `This match · ${minutes} mins`,
    sheetTotalSub: (minutes) => `in ${minutes} minutes`,
    sheetPlayerSub: (total) => `across your ${total} matches`,
    sheetTeamSub: (total) => `across the team's ${total} matches`,
    compareTitle: "Compared with yourself",
    previousLabel: "Previous 5",
    restLabel: "Rest of season",
    rangeMeta: (median, min, max) => `Median ${median} · range ${min} → ${max}`,
    noDots: "No dots were digitised for this layer.",
    stripTitle: "Season distribution",
    rankShareTitle: "Rank position",
    rankShareAria: (label, rank, total) => `${label}: ${rank} of ${total}`,
  },
  vi: {
    pageTitle: (player) => `Match Debrief · ${player}`,
    skip: "Bỏ qua đến phần chỉ số",
    minutesChip: (minutes) => `${minutes} phút`,
    snapshotKicker: "Tự so sánh",
    snapshotTitle: "chỉ số trên mức trung bình của bạn",
    snapshotAria: (above, around, below, total) =>
      `${above} trên, ${around} quanh và ${below} dưới mức trung bình của bạn trong ${total} chỉ số`,
    legendAbove: "trên TB",
    legendAround: "quanh TB",
    legendBelow: "dưới TB",
    insightsAria: "Điểm nhanh trận này",
    spotKicker: "Điểm sáng",
    viewDetail: "Xem chi tiết",
    bestAmong: (total) => `Cao nhất trong ${total} trận của bạn`,
    spotFallback: (rank, total) => `Hạng ${rank}/${total} trong các trận của bạn`,
    teamKicker: "Góc nhìn đội",
    youShort: "Bạn",
    teamShort: "Đội",
    duoAria: (pRank, pTotal, tRank, tTotal) =>
      `Bạn hạng ${pRank} trên ${pTotal}; đội hạng ${tRank} trên ${tTotal}`,
    teamBelowText: (teamRank, teamTotal) =>
      `Cá nhân dưới mức quen thuộc; đội đứng thứ ${teamRank} trong ${teamTotal} trận ở chỉ số này.`,
    teamGeneralText: (teamRank, teamTotal) =>
      `Đội đứng thứ ${teamRank} trong ${teamTotal} trận ở chỉ số này.`,
    metricsTitle: "Điểm lại từng chỉ số",
    layerLabel: "Lớp dữ liệu",
    sizeHint: "Chấm càng lớn càng gần trận này",
    thisMatch: "Trận này",
    previous: "5 trận trước",
    rest: "Phần còn lại mùa",
    colMetric: "Chỉ số",
    matchTotal: "Tổng trận",
    playerRank: "Hạng của bạn",
    teamRank: "Hạng đội",
    ofMatches: (total) => `trong ${total} trận`,
    recoveryNote: "Thấp hơn là tốt hơn · phải = tốt hơn",
    statusAboveLong: "Trên mức TB của bạn",
    statusAroundLong: "Quanh mức TB của bạn",
    statusBelowLong: "Dưới mức TB của bạn",
    rowAria: (name, value, status, pRank, pTotal, tRank, tTotal) =>
      `${name}: ${value}. ${status}. Hạng của bạn ${pRank}/${pTotal}; hạng đội ${tRank}/${tTotal}. Mở chi tiết.`,
    groupCount: (count) => `${count} chỉ số`,
    groupLabel: (index, title) => `Nhóm ${index} · ${title}`,
    sheetEyebrow: "Chi tiết chỉ số",
    close: "Đóng",
    sheetSub: (minutes) => `Trận này · ${minutes} phút`,
    sheetTotalSub: (minutes) => `trong ${minutes} phút`,
    sheetPlayerSub: (total) => `trong ${total} trận của bạn`,
    sheetTeamSub: (total) => `trong ${total} trận của đội`,
    compareTitle: "So với chính bạn",
    previousLabel: "5 trận trước",
    restLabel: "Phần còn lại mùa",
    rangeMeta: (median, min, max) => `Trung vị ${median} · khoảng ${min} → ${max}`,
    noDots: "Không có chấm nào được số hoá.",
    stripTitle: "Phân bố cả mùa",
    rankShareTitle: "Vị trí xếp hạng",
    rankShareAria: (label, rank, total) => `${label}: hạng ${rank}/${total}`,
  },
};

const STATUS_META = {
  above: { icon: "arrow-up-right", longKey: "statusAboveLong" },
  around: { icon: "minus", longKey: "statusAroundLong" },
  below: { icon: "arrow-down-right", longKey: "statusBelowLong" },
};

const LOCALES = { vi: "vi-VN", en: "en-GB" };

let language = "vi";
let selectedMetricId = DATA.metrics[0].metric_id;
let summaryState = null;
let lastTrigger = null;

const rowsEl = document.querySelector("#rows");
const metricDialog = document.querySelector("#metric-dialog");
const sheetTitleEl = document.querySelector("#sheet-title");
const sheetBodyEl = document.querySelector("#sheet-body");
const spotOpenEl = document.querySelector("#spot-open");
const teamOpenEl = document.querySelector("#team-open");

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

function esc(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ESCAPES[ch]);
}

function icon(name, extraClass = "") {
  const cls = `icon${extraClass ? ` ${extraClass}` : ""}`;
  return `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#icon-${name}"></use></svg>`;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function metricLabel(metric) {
  return language === "vi" ? metric.label_vi : metric.label_en;
}

function groupTitle(group) {
  return group.title[language];
}

function valueHtml(metric) {
  const raw = String(metric.display_value);
  const unit = metric.unit === "count" ? "" : metric.unit;
  let number = raw;
  if (unit && raw.toLowerCase().endsWith(unit.toLowerCase())) {
    number = raw.slice(0, -unit.length).trim();
  }
  return `<span class="num">${esc(number)}</span>${unit ? `<span class="unit">${esc(unit)}</span>` : ""}`;
}

/* ------------------------------------------------------------------ */
/* Data helpers                                                        */
/* ------------------------------------------------------------------ */

function observationsFor(metricId) {
  // The detail chart data is the shared dot source so recency_rank reaches
  // both the main board and the detail sheet.
  return DATA.detail_charts.dots.filter((o) => o.metric_id === metricId);
}

function currentPosition(metricId) {
  const current = observationsFor(metricId).find((o) => o.group === "current");
  return current ? current.normalised_position : 0;
}

function statusFor(position) {
  if (position > STATUS_THRESHOLD) return "above";
  if (position < -STATUS_THRESHOLD) return "below";
  return "around";
}

function weightedStats(observations) {
  if (!observations.length) return null;
  const points = observations
    .map((o) => ({ position: o.normalised_position, weight: Math.max(1, o.estimated_dot_count || 1) }))
    .sort((a, b) => a.position - b.position);
  const totalWeight = points.reduce((total, point) => total + point.weight, 0);
  const quantile = (q) => {
    let seen = 0;
    for (const point of points) {
      seen += point.weight;
      if (seen >= totalWeight * q) return point.position;
    }
    return points[points.length - 1].position;
  };
  return {
    min: points[0].position,
    p25: quantile(0.25),
    median: quantile(0.5),
    p75: quantile(0.75),
    max: points[points.length - 1].position,
  };
}

function detailDotsFor(metricId) {
  return DATA.detail_charts.dots.filter((o) => o.metric_id === metricId);
}

function rankInfoFor(metricId) {
  return DATA.detail_charts.ranks.find((row) => row.metric_id === metricId) || null;
}

function metricIndex(metricId) {
  return DATA.metrics.findIndex((m) => m.metric_id === metricId);
}

function groupForMetric(metricId) {
  const index = metricIndex(metricId);
  let current = GROUPS[0];
  for (const group of GROUPS) {
    if (index >= metricIndex(group.before)) current = group;
  }
  return current;
}

function metricsInGroup(group) {
  const groupIdx = GROUPS.indexOf(group);
  const start = metricIndex(group.before);
  const next = GROUPS[groupIdx + 1];
  const end = next ? metricIndex(next.before) : DATA.metrics.length;
  return DATA.metrics.slice(start, end);
}

/* ------------------------------------------------------------------ */
/* Plot rendering                                                      */
/* ------------------------------------------------------------------ */

const DOT_SIZE = { current: 26, previous_5: 15, rest_of_season: 11 };
const RECENCY_SIZE = [24, 21, 18, 15, 12];

function dotSize(obs) {
  // With recency_rank (1 = nearest of the previous five), each of the five
  // red dots gets its own size; otherwise the whole group shares one size.
  if (obs.group === "previous_5" && Number.isFinite(obs.recency_rank)) {
    const rank = Math.min(Math.max(Math.round(obs.recency_rank), 1), 5);
    return RECENCY_SIZE[rank - 1];
  }
  return DOT_SIZE[obs.group] || 11;
}

function dotOpacity(obs) {
  if (obs.group !== "previous_5") return "";
  // Recency gradient only when the data actually carries recency_rank
  // (1 = most recent ... 5 = five matches ago).
  if (typeof obs.recency_rank === "number") {
    return String(1 - (Math.min(Math.max(obs.recency_rank, 1), 5) - 1) * 0.14);
  }
  return "";
}

function plotScaleMarkup(stats) {
  if (!stats) return "";
  const left = clamp(50 + stats.p25 * 46, 0, 100).toFixed(2);
  const right = clamp(50 + stats.p75 * 46, 0, 100).toFixed(2);
  return `<span class="plot-band" style="left:${left}%;width:${Math.max(Number(right) - Number(left), 0).toFixed(2)}%"></span>`;
}

function plotMarkup(metricId, observations = observationsFor(metricId), bandStats = null) {
  const order = { rest_of_season: 0, previous_5: 1, current: 2 };
  const ordered = [...observations].sort((a, b) => order[a.group] - order[b.group]);
  const dots = ordered
    .map((obs) => {
      const size = dotSize(obs);
      const left = (50 + obs.normalised_position * 46).toFixed(2);
      const opacity = dotOpacity(obs);
      return `<span class="dot ${obs.group}" style="width:${size}px;height:${size}px;left:${left}%${
        opacity ? `;opacity:${opacity}` : ""
      }"></span>`;
    })
    .join("");
  return `<div class="plot" aria-hidden="true"><span class="avg-line"></span><div class="plot-track">${plotScaleMarkup(bandStats)}${dots}</div></div>`;
}

function statusPill(status) {
  const meta = STATUS_META[status];
  const t = STRINGS[language];
  return `<span class="status status--${status}" role="img" aria-label="${esc(
    t[meta.longKey]
  )}">${icon(meta.icon)}</span>`;
}

/* ------------------------------------------------------------------ */
/* Chrome                                                              */
/* ------------------------------------------------------------------ */

function applyI18n(t) {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const value = t[el.dataset.i18n];
    if (typeof value === "string") el.textContent = value;
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const value = t[el.dataset.i18nAria];
    if (typeof value === "string") el.setAttribute("aria-label", value);
  });
}

function renderChrome() {
  const t = STRINGS[language];
  const meta = DATA.metadata;
  document.documentElement.lang = language;
  document.title = t.pageTitle(meta.player_label);
  applyI18n(t);

  document.querySelector("#player-label").textContent = meta.player_label;
  const fixtureEl = document.querySelector("#fixture-label");
  const fixtureParts = meta.fixture_label.split(/\s+vs\s+/i);
  if (meta.score_label && fixtureParts.length === 2) {
    fixtureEl.innerHTML = `${esc(fixtureParts[0])} <span class="hero-score">${esc(
      meta.score_label
    )}</span> ${esc(fixtureParts[1])}`;
    fixtureEl.setAttribute("aria-label", `${fixtureParts[0]} ${meta.score_label} ${fixtureParts[1]}`);
  } else {
    fixtureEl.textContent = meta.fixture_label;
  }
  document.querySelector("#date-label").textContent = meta.date_label;
  document.querySelector("#minutes-label").textContent = t.minutesChip(meta.minutes);
  document.querySelector("#player-match-label").textContent = t.ofMatches(meta.player_match_number);
  document.querySelector("#team-match-label").textContent = t.ofMatches(meta.team_match_number);
}

/* ------------------------------------------------------------------ */
/* Quick-read summary + two insight cards                              */
/* ------------------------------------------------------------------ */

function renderSummary() {
  const t = STRINGS[language];
  const playerTotal = DATA.metadata.player_match_number;
  const teamTotal = DATA.metadata.team_match_number;

  const entries = DATA.metrics.map((metric) => {
    const position = currentPosition(metric.metric_id);
    return { metric, position, status: statusFor(position) };
  });

  const counts = { above: 0, around: 0, below: 0 };
  entries.forEach((entry) => {
    counts[entry.status] += 1;
  });

  document.querySelector("#above-count").textContent = `${counts.above}/${entries.length}`;
  const pipMeter = document.querySelector("#pip-meter");
  pipMeter.innerHTML = entries
    .map(
      (entry) =>
        `<span class="pip pip--${entry.status}" title="${esc(
          `${metricLabel(entry.metric)} · ${t[STATUS_META[entry.status].longKey]}`
        )}"></span>`
    )
    .join("");
  pipMeter.setAttribute(
    "aria-label",
    t.snapshotAria(counts.above, counts.around, counts.below, entries.length)
  );

  document.querySelector("#snapshot-legend").innerHTML = [
    `<span class="snapshot-state snapshot-state--above" role="img" aria-label="${counts.above} ${esc(
      t.legendAbove
    )}">${icon("arrow-up-right")}${counts.above}</span>`,
    `<span class="snapshot-state snapshot-state--around" role="img" aria-label="${counts.around} ${esc(
      t.legendAround
    )}">${icon("minus")}${counts.around}</span>`,
    `<span class="snapshot-state snapshot-state--below" role="img" aria-label="${counts.below} ${esc(
      t.legendBelow
    )}">${icon("arrow-down-right")}${counts.below}</span>`,
  ].join("");

  // Standout: strongest position above the player's own average; fall back to
  // the strongest position overall if nothing clears the dead-band.
  const spotCandidates = entries
    .filter((entry) => entry.status === "above")
    .sort((a, b) => b.position - a.position || a.metric.player_rank - b.metric.player_rank);
  const spot = spotCandidates[0] || [...entries].sort((a, b) => b.position - a.position)[0];

  // Team lens: the metric where the team ranked strongest, preferring the
  // player's lower-than-usual output so the player/team contrast is explicit.
  const team = [...entries].sort((a, b) => {
    const ratioDiff = a.metric.team_rank / teamTotal - b.metric.team_rank / teamTotal;
    return ratioDiff || a.position - b.position;
  })[0];

  if (!spot || !team) return;

  document.querySelector("#spot-rank-chip").textContent = `#${spot.metric.player_rank}/${playerTotal}`;
  document.querySelector("#spot-metric").textContent = metricLabel(spot.metric);
  document.querySelector("#spot-value").innerHTML = valueHtml(spot.metric);
  document.querySelector("#spot-desc").textContent =
    spot.metric.player_rank === 1
      ? t.bestAmong(playerTotal)
      : t.spotFallback(spot.metric.player_rank, playerTotal);
  spotOpenEl.dataset.metricId = spot.metric.metric_id;
  spotOpenEl.setAttribute(
    "aria-label",
    `${t.viewDetail}: ${metricLabel(spot.metric)}`
  );

  document.querySelector("#team-rank-chip").textContent = `${t.teamShort} #${team.metric.team_rank}/${teamTotal}`;
  document.querySelector("#team-metric").textContent = metricLabel(team.metric);
  document.querySelector("#team-value").innerHTML = valueHtml(team.metric);
  document.querySelector("#team-you-rank").textContent = `#${team.metric.player_rank}/${playerTotal}`;
  document.querySelector("#team-team-rank").textContent = `#${team.metric.team_rank}/${teamTotal}`;
  document.querySelector(".duo-ranks").setAttribute(
    "aria-label",
    t.duoAria(team.metric.player_rank, playerTotal, team.metric.team_rank, teamTotal)
  );
  document.querySelector("#team-desc").textContent =
    team.status === "below"
      ? t.teamBelowText(team.metric.team_rank, teamTotal)
      : t.teamGeneralText(team.metric.team_rank, teamTotal);
  teamOpenEl.dataset.metricId = team.metric.metric_id;
  teamOpenEl.setAttribute(
    "aria-label",
    `${t.viewDetail}: ${metricLabel(team.metric)}`
  );

  summaryState = { spot: spot.metric, team: team.metric };
}

/* ------------------------------------------------------------------ */
/* Metrics board                                                       */
/* ------------------------------------------------------------------ */

function rowMarkup(metric) {
  const t = STRINGS[language];
  const playerTotal = DATA.metadata.player_match_number;
  const teamTotal = DATA.metadata.team_match_number;
  const position = currentPosition(metric.metric_id);
  const status = statusFor(position);
  const label = metricLabel(metric);
  const note =
    metric.metric_id === "recovery_time"
      ? `<span class="metric-note">${esc(t.recoveryNote)}</span>`
      : "";
  const aria = t.rowAria(
    label,
    metric.display_value,
    t[STATUS_META[status].longKey],
    metric.player_rank,
    playerTotal,
    metric.team_rank,
    teamTotal
  );

  return `<button type="button" class="metric-row" data-metric-id="${esc(metric.metric_id)}" aria-haspopup="dialog" aria-label="${esc(
    aria
  )}">
    <span class="metric-head">
      <span class="metric-label"><span class="metric-name">${esc(label)}</span>${note}</span>
      ${statusPill(status)}
    </span>
    <span class="metric-value">${valueHtml(metric)}</span>
    <span class="rank-pair">
      <span class="rank rank--player"><span class="rank-label">${esc(t.youShort)}</span><strong>${
    metric.player_rank
  }</strong><small>/${playerTotal}</small></span>
      <span class="rank rank--team"><span class="rank-label">${esc(t.teamShort)}</span><strong>${
    metric.team_rank
  }</strong><small>/${teamTotal}</small></span>
    </span>
    <span class="plot-area">${plotMarkup(metric.metric_id)}</span>
    ${icon("caret-right", "metric-chevron")}
  </button>`;
}

function renderRows() {
  const t = STRINGS[language];
  rowsEl.innerHTML = "";

  for (const metric of DATA.metrics) {
    const group = groupForMetric(metric.metric_id);
    const firstInGroup = DATA.metrics.indexOf(metric) === metricIndex(group.before);
    if (firstInGroup) {
      const index = GROUPS.indexOf(group) + 1;
      const count = metricsInGroup(group).length;
      rowsEl.insertAdjacentHTML(
        "beforeend",
        `<div class="group-head"><span class="group-index" aria-hidden="true">${String(index).padStart(
          2,
          "0"
        )}</span><h3 class="group-title">${esc(groupTitle(group))}</h3><span class="group-count">${esc(
          t.groupCount(count)
        )}</span></div>`
      );
    }
    rowsEl.insertAdjacentHTML("beforeend", rowMarkup(metric));
  }

  rowsEl.querySelectorAll(".metric-row").forEach((row) => {
    row.addEventListener("click", () => openMetric(row.dataset.metricId));
  });
  applyLayerVisibility();
}

function applyLayerVisibility() {
  const showPrevious = document.querySelector("#toggle-previous").checked;
  const showRest = document.querySelector("#toggle-rest").checked;
  document
    .querySelectorAll("#rows .dot.previous_5")
    .forEach((dot) => dot.classList.toggle("hidden", !showPrevious));
  document
    .querySelectorAll("#rows .dot.rest_of_season")
    .forEach((dot) => dot.classList.toggle("hidden", !showRest));
}

/* ------------------------------------------------------------------ */
/* Metric detail sheet                                                 */
/* ------------------------------------------------------------------ */

function dumbbellRow(label, stats, variant, currentValue, t) {
  if (!stats) {
    return `<div class="dumbbell-row"><div class="dumbbell-head"><span class="dumbbell-label">${esc(label)}</span></div><p class="range-empty">${esc(
      t.noDots
    )}</p></div>`;
  }
  const pct = (value) => clamp(50 + value * 46, 0, 100);
  const median = pct(stats.median);
  const current = pct(currentValue);

  return `<div class="dumbbell-row dumbbell-row--${variant}">
    <div class="dumbbell-head">
      <span class="dumbbell-label">${esc(label)}</span>
    </div>
    <div class="dumbbell-track" role="img" aria-label="${esc(t.compareTitle)} · ${esc(label)}">
      <span class="dumbbell-band" style="left:${pct(stats.p25).toFixed(
        2
      )}%;width:${Math.max(pct(stats.p75) - pct(stats.p25), 0).toFixed(2)}%"></span>
      <span class="dumbbell-zero"></span>
      <span class="dumbbell-link" style="left:${Math.min(median, current).toFixed(2)}%;width:${Math.abs(
        current - median
      ).toFixed(2)}%"></span>
      <span class="dumbbell-dot dumbbell-dot--median" style="left:${median.toFixed(2)}%"></span>
      <span class="dumbbell-dot dumbbell-dot--current" style="left:${current.toFixed(2)}%"></span>
    </div>
  </div>`;
}

function rankShareRows(metric, t) {
  const info = rankInfoFor(metric.metric_id) || {
    player_rank: metric.player_rank,
    player_rank_of: DATA.metadata.player_match_number,
    team_rank: metric.team_rank,
    team_rank_of: DATA.metadata.team_match_number,
  };
  const row = (label, rank, total, variant) => {
    const cells = Array.from({ length: total }, (_, index) => {
      return `<i class="rank-cell${index === rank - 1 ? " is-current" : ""}"></i>`;
    }).join("");
    return `<div class="rank-share-row rank-share-row--${variant}">
      <div class="rank-share-head">
        <span class="rank-share-label">${esc(label)}</span>
        <span class="rank-share-value">${rank}<small>/${total}</small></span>
      </div>
      <div class="rank-cells" style="--rank-of:${total}" role="img" aria-label="${esc(
        t.rankShareAria(label, rank, total)
      )}">${cells}</div>
      <div class="rank-scale" aria-hidden="true"><span>1</span><span>${total}</span></div>
    </div>`;
  };
  return [
    row(t.playerRank, info.player_rank, info.player_rank_of, "player"),
    row(t.teamRank, info.team_rank, info.team_rank_of, "team"),
  ].join("");
}

function renderSheet() {
  const t = STRINGS[language];
  const metric = DATA.metrics.find((m) => m.metric_id === selectedMetricId) || DATA.metrics[0];
  const detailDots = detailDotsFor(metric.metric_id);
  const position = currentPosition(metric.metric_id);
  const status = statusFor(position);
  const label = metricLabel(metric);
  const stripStats = weightedStats(detailDots);
  const previousStats = weightedStats(detailDots.filter((o) => o.group === "previous_5"));
  const restStats = weightedStats(detailDots.filter((o) => o.group === "rest_of_season"));
  const group = groupForMetric(metric.metric_id);
  const groupLabel = t.groupLabel(GROUPS.indexOf(group) + 1, groupTitle(group));

  sheetTitleEl.textContent = label;
  dynamicSheetI18n(t);

  sheetBodyEl.innerHTML = `
    <div class="sheet-hero">
      <div class="sheet-status-row">
        ${statusPill(status)}
        <span class="sheet-group-name">${esc(groupLabel)}</span>
      </div>
      <div class="sheet-value">${valueHtml(metric)}</div>
      <p class="sheet-sub">${esc(t.sheetSub(DATA.metadata.minutes))}</p>
      ${
        metric.metric_id === "recovery_time"
          ? `<p class="sheet-dir-note">${icon("info")}<span>${esc(t.recoveryNote)}</span></p>`
          : ""
      }
    </div>

    <section class="chart-card strip-card" aria-labelledby="strip-title">
      <div class="chart-head">
        <h3 id="strip-title">${esc(t.stripTitle)}</h3>
      </div>
      <div class="plot-key" aria-hidden="true">
        <span><i class="swatch current"></i>${esc(t.thisMatch)}</span>
        <span><i class="swatch previous"></i>${esc(t.previous)}</span>
        <span><i class="swatch rest"></i>${esc(t.rest)}</span>
        <span class="plot-key-size">${esc(t.sizeHint)}</span>
      </div>
      ${plotMarkup(metric.metric_id, detailDots, stripStats)}
    </section>

    <div class="stat-grid">
      <div class="mini-stat">
        <span class="mini-label">${esc(t.matchTotal)}</span>
        <span class="mini-value mini-value--total">${valueHtml(metric)}</span>
        <span class="mini-sub">${esc(t.sheetTotalSub(DATA.metadata.minutes))}</span>
      </div>
      <div class="mini-stat mini-stat--player">
        <span class="mini-label">${esc(t.playerRank)}</span>
        <span class="mini-value mini-value--rank">${metric.player_rank}<small>/${DATA.metadata.player_match_number}</small></span>
        <span class="mini-sub">${esc(t.sheetPlayerSub(DATA.metadata.player_match_number))}</span>
      </div>
      <div class="mini-stat mini-stat--team">
        <span class="mini-label">${esc(t.teamRank)}</span>
        <span class="mini-value mini-value--rank">${metric.team_rank}<small>/${DATA.metadata.team_match_number}</small></span>
        <span class="mini-sub">${esc(t.sheetTeamSub(DATA.metadata.team_match_number))}</span>
      </div>
    </div>

    <section class="compare-card" aria-labelledby="compare-title">
      <h3 id="compare-title">${esc(t.compareTitle)}</h3>
      <div class="dumbbell-list">
        ${dumbbellRow(t.previousLabel, previousStats, "prev", position, t)}
        ${dumbbellRow(t.restLabel, restStats, "rest", position, t)}
      </div>
    </section>

    <section class="chart-card rank-share-card" aria-labelledby="rank-share-title">
      <div class="chart-head">
        <h3 id="rank-share-title">${esc(t.rankShareTitle)}</h3>
      </div>
      ${rankShareRows(metric, t)}
    </section>
  `;
}

// The dialog header is static markup, so localise its data-i18n nodes when
// the sheet opens (the rest of the page is localised by renderChrome).
function dynamicSheetI18n(t) {
  document.querySelectorAll("#metric-dialog [data-i18n]").forEach((el) => {
    const value = t[el.dataset.i18n];
    if (typeof value === "string") el.textContent = value;
  });
  document.querySelectorAll("#metric-dialog [data-i18n-aria]").forEach((el) => {
    const value = t[el.dataset.i18nAria];
    if (typeof value === "string") el.setAttribute("aria-label", value);
  });
}

function openMetric(metricId) {
  selectedMetricId = metricId;
  lastTrigger = document.activeElement;
  renderSheet();
  if (typeof metricDialog.showModal === "function") {
    if (!metricDialog.open) metricDialog.showModal();
  } else {
    metricDialog.setAttribute("open", "");
  }
  document.documentElement.classList.add("sheet-open");
  const closeButton = document.querySelector("#sheet-close");
  if (closeButton) closeButton.focus({ preventScroll: true });
}

function handleSheetClosed() {
  document.documentElement.classList.remove("sheet-open");
  if (lastTrigger && document.contains(lastTrigger)) {
    lastTrigger.focus({ preventScroll: true });
  }
}

function closeSheet() {
  if (typeof metricDialog.close === "function" && metricDialog.open) {
    metricDialog.close();
  } else {
    metricDialog.removeAttribute("open");
    handleSheetClosed();
  }
}

/* ------------------------------------------------------------------ */
/* Wiring                                                              */
/* ------------------------------------------------------------------ */

function render() {
  renderChrome();
  renderSummary();
  renderRows();
  if (metricDialog.open) renderSheet();
}

document.querySelector("#toggle-previous").addEventListener("change", applyLayerVisibility);
document.querySelector("#toggle-rest").addEventListener("change", applyLayerVisibility);

document.querySelector("#sheet-close").addEventListener("click", closeSheet);

spotOpenEl.addEventListener("click", () => {
  if (summaryState) openMetric(summaryState.spot.metric_id);
});

teamOpenEl.addEventListener("click", () => {
  if (summaryState) openMetric(summaryState.team.metric_id);
});

metricDialog.addEventListener("close", handleSheetClosed);

metricDialog.addEventListener("click", (event) => {
  if (event.target !== metricDialog) return;
  const rect = metricDialog.getBoundingClientRect();
  const outside =
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom;
  if (outside) closeSheet();
});

render();
