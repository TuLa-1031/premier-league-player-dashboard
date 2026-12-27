#!/usr/bin/env python3
"""Digitise dot positions from the published dashboard image.

The source dashboard does not publish the raw value for every historical
match. This script therefore records each dot's *normalised position*
relative to the dashboard's average line (-1 = far below average,
0 = average, +1 = far above average), grouped by colour:
yellow = current match, red = previous 5, grey = rest of season.

Usage:
    python3 scripts/extract_dots.py path/to/dashboard.png data/dots.json
"""

from __future__ import annotations

import json
import sys
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image

METRIC_IDS = [
    "total_distance",
    "hi_run_distance",
    "num_hi_runs",
    "hs_run_distance",
    "num_hs_runs",
    "sprint_distance",
    "num_sprints",
    "high_accelerations",
    "high_decelerations",
    "top_speed",
    "recovery_time",
]

# Plot panel geometry as fractions of the source image. Calibrated against
# the 750x1000 published figure; fractions keep it resolution-independent.
PLOT_LEFT = 0.082
PLOT_RIGHT = 0.744
AVERAGE_X = 0.413
PLOT_TOP = 0.090
PLOT_BOTTOM = 0.975


def classify(rgb: np.ndarray) -> np.ndarray:
    """Return 0=background, 1=current(yellow), 2=previous(red), 3=rest(grey)."""
    r = rgb[:, :, 0].astype(int)
    g = rgb[:, :, 1].astype(int)
    b = rgb[:, :, 2].astype(int)
    out = np.zeros(r.shape, dtype=np.uint8)

    yellow = (r > 145) & (g > 135) & (b < 145) & ((r - b) > 55) & ((g - b) > 45)
    red = (r > 95) & ((r - g) > 42) & ((r - b) > 32) & (g < 125)
    # Muted blue-grey dots sit clearly above the near-black panel but have
    # little colour separation, unlike the red/yellow dots.
    grey = (
        (r >= 42)
        & (r <= 105)
        & (np.abs(r - g) <= 18)
        & (b >= r - 4)
        & (b <= r + 28)
        & ~yellow
        & ~red
    )
    out[grey] = 3
    out[red] = 2
    out[yellow] = 1
    return out


def components(mask: np.ndarray) -> list[dict]:
    """8-connected components with centroid and pixel count."""
    seen = np.zeros(mask.shape, dtype=bool)
    found: list[dict] = []
    height, width = mask.shape
    ys, xs = np.nonzero(mask)
    points = set(zip(xs.tolist(), ys.tolist()))

    for start in list(points):
        if seen[start[1], start[0]]:
            continue
        queue = deque([start])
        seen[start[1], start[0]] = True
        pixels: list[tuple[int, int]] = []
        while queue:
            x, y = queue.popleft()
            pixels.append((x, y))
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    nx, ny = x + dx, y + dy
                    if (
                        0 <= nx < width
                        and 0 <= ny < height
                        and mask[ny, nx]
                        and not seen[ny, nx]
                    ):
                        seen[ny, nx] = True
                        queue.append((nx, ny))
        arr = np.asarray(pixels, dtype=float)
        found.append(
            {
                "x": float(arr[:, 0].mean()),
                "y": float(arr[:, 1].mean()),
                "pixels": len(pixels),
                "x_min": int(arr[:, 0].min()),
                "x_max": int(arr[:, 0].max()),
                "y_min": int(arr[:, 1].min()),
                "y_max": int(arr[:, 1].max()),
            }
        )
    return found


def main() -> int:
    if len(sys.argv) != 3:
        print(__doc__.strip())
        return 2

    image_path, output_path = Path(sys.argv[1]), Path(sys.argv[2])
    image = Image.open(image_path).convert("RGB")
    width, height = image.size
    rgb = np.asarray(image)
    labels = classify(rgb)

    x0, x1 = int(width * PLOT_LEFT), int(width * PLOT_RIGHT)
    y0, y1 = int(height * PLOT_TOP), int(height * PLOT_BOTTOM)
    crop = labels[y0:y1, x0:x1]

    by_group: dict[int, list[dict]] = {}
    for code in (1, 2, 3):
        comps = components(crop == code)
        # Real dots are filled circles. Drop specks, text fragments and the
        # thin average line (very tall/narrow components).
        comps = [
            c
            for c in comps
            if c["pixels"] >= max(35, width * height * 0.000035)
            and (c["x_max"] - c["x_min"]) >= 5
            and (c["y_max"] - c["y_min"]) >= 5
            and (c["y_max"] - c["y_min"]) <= height * 0.045
        ]
        for c in comps:
            c["x"] += x0
            c["y"] += y0
        by_group[code] = comps

    current = sorted(by_group[1], key=lambda c: c["y"])
    if len(current) != len(METRIC_IDS):
        print(
            f"warning: found {len(current)} yellow/current dots, "
            f"expected {len(METRIC_IDS)}",
            file=sys.stderr,
        )
        for c in current:
            print(f"  yellow x={c['x']:.1f} y={c['y']:.1f} px={c['pixels']}", file=sys.stderr)

    # The 11 yellow dots define the row centres, top to bottom.
    row_centres = [c["y"] for c in current[: len(METRIC_IDS)]]
    centre_x = width * AVERAGE_X
    half_width = width * (PLOT_RIGHT - PLOT_LEFT) / 2

    group_names = {1: "current", 2: "previous_5", 3: "rest_of_season"}
    # Visible area of one unoccluded dot in the 746x1318 source figure,
    # scaled to whatever resolution is supplied. Overlapping dots merge
    # into one component, so area gives a multiplicity estimate; a dot
    # fully hidden behind another colour cannot be recovered from the image.
    single_dot_pixels = {
        1: 531 * width * height / (746 * 1318),
        2: 320 * width * height / (746 * 1318),
        3: 153 * width * height / (746 * 1318),
    }

    def multiplicity(code: int, pixels: int) -> int:
        ratio = pixels / single_dot_pixels[code]
        if ratio < 1.35:
            return 1
        if ratio < 2.35:
            return 2
        return max(3, round(ratio))

    observations = []
    for code in (1, 2, 3):
        for c in by_group[code]:
            row = min(range(len(row_centres)), key=lambda i: abs(row_centres[i] - c["y"]))
            if abs(row_centres[row] - c["y"]) > height * 0.028:
                continue
            observations.append(
                {
                    "metric_id": METRIC_IDS[row],
                    "group": group_names[code],
                    "normalised_position": round((c["x"] - centre_x) / half_width, 4),
                    "image_x_fraction": round(c["x"] / width, 4),
                    "image_y_fraction": round(c["y"] / height, 4),
                    "component_pixels": c["pixels"],
                    "estimated_dot_count": multiplicity(code, c["pixels"]),
                }
            )

    observations.sort(key=lambda o: (METRIC_IDS.index(o["metric_id"]), o["group"], o["normalised_position"]))
    payload = {
        "source_image": image_path.name,
        "image_size": {"width": width, "height": height},
        "scale": "-1 = far below average, 0 = average line, +1 = far above average",
        "observations": observations,
    }
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")

    counts: dict[str, dict[str, int]] = {}
    for obs in observations:
        counts.setdefault(obs["metric_id"], {}).setdefault(obs["group"], 0)
        counts[obs["metric_id"]][obs["group"]] += obs["estimated_dot_count"]
    print(f"image {width}x{height}; wrote {len(observations)} observations to {output_path}")
    for metric_id in METRIC_IDS:
        print(metric_id, counts.get(metric_id, {}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
