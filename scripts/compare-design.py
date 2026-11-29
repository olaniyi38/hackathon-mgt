"""Capture an app route at a design PNG's exact size and write comparison images.

Usage: python3 scripts/compare-design.py "<design.png>" <url> <name> [--role organizer|judge] [--width N]

Writes into .design-compare/ (git-ignored):
  <name>-app.png    the app screenshot
  <name>-blend.png  50/50 overlay of design and app (misalignment shows as doubled edges)
  <name>-side.png   design (left) and app (right), half size
Prints the mean absolute pixel difference (0-255).

Each run uses a fresh browser context, so the mock store reseeds. --role sets the
session role in localStorage before loading the page. --width captures at a custom
width (no design comparison) for responsive checks.
"""

import argparse
import os

from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

ROLE_STORAGE_KEY = "hackathon-mgt.role"
SETTLE_MS = 1500
OUT_DIR = os.environ.get(
    "COMPARE_OUT",
    os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".design-compare"),
)


def capture(url, width, height, role, path):
    """Screenshot url at width x height with the given session role."""
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        context = browser.new_context(viewport={"width": width, "height": height})
        page = context.new_page()
        if role:
            origin = "/".join(url.split("/")[:3])
            page.goto(origin)
            page.evaluate(f"localStorage.setItem('{ROLE_STORAGE_KEY}', '{role}')")
        page.goto(url)
        page.wait_for_timeout(SETTLE_MS)
        page.screenshot(path=path)
        browser.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("design")
    parser.add_argument("url")
    parser.add_argument("name")
    parser.add_argument("--role", default=None)
    parser.add_argument("--width", type=int, default=None)
    args = parser.parse_args()

    os.makedirs(OUT_DIR, exist_ok=True)
    shot = os.path.join(OUT_DIR, f"{args.name}-app.png")

    if args.width:
        capture(args.url, args.width, 1400, args.role, shot)
        print(f"{args.name}: captured at {args.width}px -> {shot}")
        return

    design = Image.open(args.design).convert("RGB")
    width, height = design.size
    capture(args.url, width, height, args.role, shot)
    app = Image.open(shot).convert("RGB").resize((width, height))

    diff = ImageChops.difference(app, design).convert("L")
    histogram = diff.histogram()
    score = sum(value * count for value, count in enumerate(histogram)) / (width * height)

    side = Image.new("RGB", (width * 2, height), "white")
    side.paste(design, (0, 0))
    side.paste(app, (width, 0))
    side.resize((width, height // 2)).save(os.path.join(OUT_DIR, f"{args.name}-side.png"))
    Image.blend(design, app, 0.5).save(os.path.join(OUT_DIR, f"{args.name}-blend.png"))
    print(f"{args.name}: mean abs diff {score:.1f}/255")


if __name__ == "__main__":
    main()
