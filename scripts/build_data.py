#!/usr/bin/env python3
"""Build the dashboard's JSON/CSV/JS data files from the source tables.

Inputs (edit these):
    data/metrics.csv   - the 11 displayed totals and ranks
    data/dots.json     - digitised dot positions (scripts/extract_dots.py)

Outputs (generated, do not edit by hand):
    data/dashboard.json
    data/observations.csv
    src/data.js        - same payload as dashboard.json, loadable from file://
"""

from __future__ import annotations

import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

METADATA = {
    "player_label": "ANDY SINGLETON",
    "fixture_label": "LIVERPOOL vs MANCHESTER UTD",
    "date_label": "18 May 2016",
    "minutes": 95,
    "player_match_number": 17,
    "team_match_number": 21,
    "anonymised": True,
    # Context fields from the group's improvement discussion. The score is
    # supplied for this demo on request (7 - 0); the position, raw season
    # mean and red-dot time order are not public, so they stay null rather
    # than being invented. Fill them in with a club's real match data.
    "score_label": "7 - 0",
    "position_label": None,
    "season_mean_by_metric": None,
    "eligibility": {
        "full_dashboard_min_minutes": 70,
        "pro_rated_to_minutes": 90,
        "under_threshold": "short summary instead of the full dashboard",
    },
    "provenance": (
        "Chapter 11 example from The Big Book of Dashboards. The physical "
        "metrics are genuine 2015-16 Premier League match data for an "
        "anonymous player; the player name and fixture are substitute "
        "labels, not a real Liverpool v Manchester United match."
    ),
    "sources": [
        {
            "name": "O'Reilly - The Big Book of Dashboards, Chapter 11",
            "url": "https://www.oreilly.com/library/view/the-big-book/9781119282716/c11.xhtml",
        },
        {
            "name": "Big Book of Dashboards - dashboard downloads (Chapter 11 Tableau workbook)",
            "url": "https://BigBookOfDashboards.com/dashboards.html",
        },
    ],
    "dot_position_note": (
        "Historical raw values per match are not published. Dot positions "
        "are digitised from the published dashboard image and stored as a "
        "normalised position relative to the average line "
        "(-1 = far below average, 0 = average, +1 = far above average). "
        "Overlapping dots merge into one visible component; "
        "estimated_dot_count records the estimated multiplicity."
    ),
}


def read_metrics() -> list[dict]:
    with (ROOT / "data" / "metrics.csv").open(newline="", encoding="utf-8") as fh:
        rows = list(csv.DictReader(fh))
    for row in rows:
        row["match_total"] = float(row["match_total"])
        if row["match_total"].is_integer():
            row["match_total"] = int(row["match_total"])
        row["player_rank"] = int(row["player_rank"])
        row["team_rank"] = int(row["team_rank"])
    return rows


def read_chart_dots() -> list[dict]:
    """Weighted strip source for the metric detail sheet."""
    with (ROOT / "data" / "chart_dots.csv").open(newline="", encoding="utf-8") as fh:
        rows = list(csv.DictReader(fh))
    for row in rows:
        row["normalised_position"] = float(row["normalised_position"])
        row["estimated_dot_count"] = int(row["estimated_dot_count"])
        raw_rank = (row.get("recency_rank") or "").strip()
        row["recency_rank"] = int(raw_rank) if raw_rank else None
    return rows


def read_chart_ranks() -> list[dict]:
    """Rank-share source for the metric detail sheet."""
    with (ROOT / "data" / "chart_ranks.csv").open(newline="", encoding="utf-8") as fh:
        rows = list(csv.DictReader(fh))
    for row in rows:
        for field in ("player_rank", "player_rank_of", "team_rank", "team_rank_of"):
            row[field] = int(row[field])
    return rows


def main() -> int:
    metrics = read_metrics()
    dots = json.loads((ROOT / "data" / "dots.json").read_text(encoding="utf-8"))
    observations = dots["observations"]
    for obs in observations:
        # 1 = most recent of the previous 5 ... 5 = five matches ago.
        # Not recoverable from the published image; null in this sample.
        obs.setdefault("recency_rank", None)

    known = {m["metric_id"] for m in metrics}
    unknown = {o["metric_id"] for o in observations} - known
    if unknown:
        raise SystemExit(f"dots.json references unknown metrics: {sorted(unknown)}")

    chart_dots = read_chart_dots()
    chart_ranks = read_chart_ranks()
    for source, rows in (("chart_dots.csv", chart_dots), ("chart_ranks.csv", chart_ranks)):
        missing = {m["metric_id"] for m in metrics} - {r["metric_id"] for r in rows}
        unknown_rows = {r["metric_id"] for r in rows} - known
        if missing or unknown_rows:
            raise SystemExit(
                f"{source} metric mismatch: missing={sorted(missing)} unknown={sorted(unknown_rows)}"
            )

    payload = {
        "metadata": METADATA,
        "metrics": metrics,
        "observations": observations,
        "detail_charts": {"dots": chart_dots, "ranks": chart_ranks},
    }

    (ROOT / "data" / "dashboard.json").write_text(
        json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )

    with (ROOT / "data" / "observations.csv").open("w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(
            fh,
            fieldnames=[
                "metric_id",
                "group",
                "normalised_position",
                "estimated_dot_count",
                "image_x_fraction",
                "image_y_fraction",
                "component_pixels",
                "recency_rank",
            ],
        )
        writer.writeheader()
        writer.writerows(observations)

    (ROOT / "src" / "data.js").write_text(
        "// Generated by scripts/build_data.py - do not edit by hand.\n"
        "window.DASHBOARD_DATA = "
        + json.dumps(payload, indent=2, ensure_ascii=False)
        + ";\n",
        encoding="utf-8",
    )
    print(f"built dashboard data: {len(metrics)} metrics, {len(observations)} dot components")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
