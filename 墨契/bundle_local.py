from pathlib import Path
import re

root = Path(__file__).resolve().parent
dist = root / "dist"
html = (dist / "index.html").read_text(encoding="utf-8")

def inline_script(match):
    src = match.group(1).lstrip("/")
    script = (dist / src).read_text(encoding="utf-8").replace("</script", "<\\/script")
    return f'<script type="module">{script}</script>'

def inline_style(match):
    href = match.group(1).lstrip("/")
    style = (dist / href).read_text(encoding="utf-8")
    return f"<style>{style}</style>"

html = re.sub(r'<script[^>]+src="([^"]+)"[^>]*></script>', inline_script, html)
html = re.sub(r'<link[^>]+href="([^"]+\.css)"[^>]*/?>', inline_style, html)
output = root / "墨契.html"
output.write_text(html, encoding="utf-8")
print(f"已生成 {output.name}（{output.stat().st_size / 1024:.1f} KB），全部脚本和样式均已内联。")
