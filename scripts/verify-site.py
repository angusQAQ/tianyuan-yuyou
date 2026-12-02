"""Wait for the public game files to match this checkout, with TLS verification."""
import hashlib
from pathlib import Path
import sys
import time
from urllib.parse import urljoin
from urllib.request import urlopen

root = Path(__file__).resolve().parent.parent
base = sys.argv[1].rstrip('/') + '/'
files = ['index.html', 'style.css', 'js/main.js', 'js/balance.js',
         'js/vendor/three.module.js', 'manifest.webmanifest']
for attempt in range(12):
    try:
        for name in files:
            expected = hashlib.sha256((root / name).read_bytes()).digest()
            url = urljoin(base, name) + f'?verify={expected.hex()[:12]}&attempt={attempt}'
            with urlopen(url, timeout=30) as response:
                actual = hashlib.sha256(response.read()).digest()
            if actual != expected:
                raise ValueError(f'{name} is not the current version')
        print(f'PASS: {len(files)} public game files match this checkout: {base}')
        break
    except Exception as error:
        if attempt == 11:
            raise
        print(f'Waiting for deployment: {type(error).__name__}', flush=True)
        time.sleep(5)
