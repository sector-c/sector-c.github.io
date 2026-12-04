"""Synthetic build regression without requiring original artwork."""
from pathlib import Path
from tempfile import TemporaryDirectory
from build import build


with TemporaryDirectory() as tmp:
    root = Path(tmp)/'psychogun_card'
    (root/'assets').mkdir(parents=True)
    (root/'assets/header.png').write_bytes(b'fixture')
    (root/'assets/cobra-logo.webp').write_bytes(b'logo-fixture')
    (root/'style.css').write_text(".hero{background:url('assets/header.png')}", encoding='utf-8')
    for name in ['codec.js', 'ui.js', 'app.js']:
        (root/name).write_text('// '+name+' MIT notice', encoding='utf-8')
    (root/'index.html').write_text('''<link rel="stylesheet" href="style.css">
<a class="logo" href="#pagetop"><img src="assets/cobra-logo.webp"></a><img src="assets/header.png"><a href="https://example.org/guide"><img src="assets/collectibles/missing.png" data-fallback="https://example.org/image.jpg" onerror="this.src=this.dataset.fallback"></a>
<script src="codec.js"></script><script src="ui.js"></script><script src="app.js"></script>''', encoding='utf-8')
    output = build(root).read_text(encoding='utf-8')
    assert output.count('data:image/png;base64,') == 2
    assert 'href="#pagetop"><img src="data:image/webp;base64,bG9nby1maXh0dXJl"' in output
    assert '<img hidden>' in output
    assert 'https://example.org/guide' in output
    assert 'https://example.org/image.jpg' not in output
    assert 'MIT notice' in output and '<script src=' not in output
    (root/'assets/cobra-logo.webp').unlink()
    try:
        build(root)
    except FileNotFoundError:
        pass
    else:
        raise AssertionError('Missing required logo accepted')
    (root/'assets/cobra-logo.webp').write_bytes(b'logo-fixture')
    (root/'assets/header.png').unlink()
    try:
        build(root)
    except FileNotFoundError:
        pass
    else:
        raise AssertionError('Missing required artwork accepted')
print('PASS: required assets, optional offline images, attribution, and script embedding.')
