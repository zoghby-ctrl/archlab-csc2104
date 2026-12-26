from pathlib import Path
import json
from PIL import Image
import pymupdf as pdf,sys
src=Path(sys.argv[1]) if len(sys.argv)>1 else Path.home()/"Downloads"
out=Path("public/slides")
out.mkdir(parents=True,exist_ok=True)
for k,a in json.loads(Path("tmp/pdfs/audit.json").read_text()).items():
    if not k.isdigit(): continue
    doc=pdf.open(src/a["file"])
    for n,p in enumerate(doc,1):
        zoom=1260/p.rect.width
        pix=p.get_pixmap(matrix=pdf.Matrix(zoom,zoom))
        Image.frombytes("RGB",(pix.width,pix.height),pix.samples).save(out/f"{k}-{n}.webp",quality=83,method=3)
    print(k,flush=True)
