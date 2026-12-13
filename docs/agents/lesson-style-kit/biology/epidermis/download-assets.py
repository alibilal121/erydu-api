"""Download the three original, licensed microscopy files; reject changed bytes."""
import hashlib, json, pathlib, sys, urllib.request, shutil
root = pathlib.Path(__file__).resolve().parent
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else root / 'assets'
out.mkdir(parents=True, exist_ok=True)
for asset in json.loads((root / 'assets-manifest.json').read_text()):
    target = out / asset['file']
    if target.exists():
        data = target.read_bytes()
    else:
        request = urllib.request.Request(asset['download'], headers={'User-Agent':'EryduLessonAsset/1.0 (educational lesson)'} )
        with urllib.request.urlopen(request, timeout=60) as response:
            data = response.read()
    if hashlib.sha256(data).hexdigest() != asset['sha256']:
        raise SystemExit('Source changed: ' + asset['file'])
    target.write_bytes(data)
shutil.copyfile(root / 'credits.html', out / 'credits.html')
shutil.copyfile(root / 'assets-manifest.json', out / 'assets-manifest.json')
print('3 assets verified; credits copied')
