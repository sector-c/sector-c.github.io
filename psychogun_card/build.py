"""Build a standalone password center with no automatic external image fetches."""
from pathlib import Path
import base64
import re


def build(root):
    root = Path(root)
    html = (root/'index.html').read_text(encoding='utf-8')
    css = (root/'style.css').read_text(encoding='utf-8')
    assets = r'assets/[\w./-]+\.(?:png|webp)'

    def data(path):
        asset = root/path
        if not asset.is_file():
            if path.startswith('assets/collectibles/'):
                print(f'Optional image not bundled: {path}')
                return None
            raise FileNotFoundError(f'Required artwork missing: {asset}')
        mime = 'image/webp' if asset.suffix == '.webp' else 'image/png'
        return f'data:{mime};base64,'+base64.b64encode(asset.read_bytes()).decode('ascii')

    def css_asset(match):
        result = data(match.group())
        if result is None:
            raise ValueError('Optional guide image unexpectedly referenced by CSS')
        return result

    def image(match):
        tag = match.group()
        source = re.search(r'\bsrc="('+assets+r')"', tag)
        if not source:
            return tag
        encoded = data(source.group(1))
        # The standalone guide remains usable offline. Original-source links
        # are preserved, but no onerror handler fetches a remote screenshot.
        tag = re.sub(r'\s+(?:data-fallback|onerror)="[^"]*"', '', tag)
        if encoded is None:
            tag = re.sub(r'\bsrc="'+assets+r'"', 'hidden', tag)
        else:
            tag = tag.replace(source.group(1), encoded, 1)
        return tag

    css = re.sub(assets, css_asset, css)
    html = html.replace('<link rel="stylesheet" href="style.css">', '<style>\n'+css+'\n</style>')
    html = re.sub(r'<img\b[^>]*>', image, html)
    for name in ['codec.js', 'ui.js', 'app.js']:
        marker = f'<script src="{name}"></script>'
        if marker not in html:
            raise ValueError(f'Missing script reference: {name}')
        html = html.replace(marker, '<script>\n'+(root/name).read_text(encoding='utf-8')+'\n</script>')
    if re.search(r'<(?:script|img)\b[^>]*\bsrc="(?:https?:|assets/|[^"/:]+\.js)', html):
        raise ValueError('Unexpected non-inline script or image in standalone page')
    output = root.parent/'psychogun_card.html'
    output.write_text(html, encoding='utf-8')
    return output


if __name__ == '__main__':
    print(build(Path(__file__).resolve().parent))
