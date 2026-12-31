"""cards.txt -> js/film/specs.js (run from the project folder: python3 blender/specs.py)"""
import json
out = ["// صحنهٔ کارت‌ها؛ از blender/cards.txt ساخته شده است (blender/specs.py). دستی تغییرش نده.", "export const SPEC = {"]
for l in open('blender/cards.txt'):
    if l.strip(): k, s = l.rstrip('\n').split(' | ', 1); out.append(f"  {json.dumps(k.split('/')[1])}: {json.dumps(s)},")
open('js/film/specs.js', 'w').write('\n'.join(out + ['};', '']))
