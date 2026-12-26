"""Local PDF audit. Text and page previews stay in ignored scratch space."""
from pathlib import Path
import sys, json, re, pymupdf as pdf
from PIL import Image, ImageDraw
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path.home()/"Downloads"
out=Path("tmp/pdfs")
out.mkdir(exist_ok=True,parents=True)
files=sorted(root.glob("Lecture *Computer Architecture*.pdf"),key=lambda p:int(p.name.split()[1]))
files+=[root/(s+".pdf") for s in ["Basic Computer Architecture","Computer Organization and Design (3rd) Edition","The Architecture of Computer Hardware, Systems Software, Networking An Information Technology Approach"]]
audit={}
for path in files:
    lecture=path.name.startswith("Lecture")
    name=path.name.split()[1] if lecture else path.name[:3]
    doc=pdf.open(path)
    pages=[]; stats=[]; low=[]
    folder=out/name
    folder.mkdir(exist_ok=True)
    for n,p in enumerate(doc,1):
        w=850 if lecture else 128
        pixel=p.get_pixmap(matrix=pdf.Matrix(w/p.rect.width,w/p.rect.width),colorspace=pdf.csRGB if lecture else pdf.csGRAY)
        img=Image.frombytes('RGB' if lecture else 'L',(pixel.width,pixel.height),pixel.samples)
        img.save(folder/f"{n}.{'png' if lecture else 'jpg'}")
        txt=p.get_text()
        annotations=[a.info["content"] for a in p.annots() if a.info.get("content")]
        txt=' '.join((txt+" "+" ".join(annotations)).split())
        txt=re.sub(r'Computer Architecture CSC2104','',txt)
        pages.append(f"{name}.{n} {txt}")
        im=len(p.get_images())
        if len(txt)<75 and img.convert('L').getextrema()[0]<238: low.append(n)
        stats.append([n,len(txt),im,len(annotations),img.convert('L').getextrema()[0]])
    (out/(name+".txt")).write_text('\n'.join(pages),encoding='utf8')
    audit[name]=dict(file=path.name,pages=len(doc),low=low,stats=stats)
    print(name,path.name,len(doc),sum(len(t) for t in pages),len(low),low[:50],flush=True)
    (out/"audit.json").write_text(json.dumps(audit))
