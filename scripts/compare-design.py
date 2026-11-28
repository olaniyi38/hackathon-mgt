"""Capture a route headlessly at the design PNG's size and write side-by-side + diff images.
Usage: python3 compare.py <design.png> <url> <name>"""
import subprocess, sys, os, tempfile
from PIL import Image, ImageChops
design, url, name = sys.argv[1:4]
out = os.environ.get("COMPARE_OUT", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".design-compare")); os.makedirs(out, exist_ok=True)
d = Image.open(design).convert("RGB")
w, h = d.size
shot = os.path.join(out, f"{name}-app.png")
prof = tempfile.mkdtemp()
subprocess.run(["google-chrome","--headless=new","--disable-gpu","--hide-scrollbars",f"--user-data-dir={prof}",
  f"--window-size={w},{h}","--virtual-time-budget=4000",f"--screenshot={shot}",url],
  check=True, capture_output=True)
a = Image.open(shot).convert("RGB").resize((w,h))
diff = ImageChops.difference(a, d).convert("L")
score = sum(diff.get_flattened_data())/(w*h)
side = Image.new("RGB",(w*2,h),"white"); side.paste(d,(0,0)); side.paste(a,(w,0))
side.resize((w, h//2)).save(os.path.join(out,f"{name}-side.png"))
Image.blend(d, a, 0.5).save(os.path.join(out,f"{name}-blend.png"))
print(f"{name}: mean abs diff {score:.1f}/255")
