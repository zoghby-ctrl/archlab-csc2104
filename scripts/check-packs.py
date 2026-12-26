"""Check exported page numbering and separate, complete question/answer sections."""
from pathlib import Path
import re, pymupdf as pdf
import sys
for size, n in [('revision',27), ('full',236), ('hamming',33), ('written',51), ('mcq',63)]:
    path=Path('output/pdf/CSC2104-'+size+'.pdf') if len(sys.argv)==1 else Path(sys.argv[1])/(size+'.pdf')
    doc=pdf.open(path)
    texts=[p.get_text() for p in doc]
    for num,text in enumerate(texts,1):
        assert f'{num} / {len(texts)}' in text,(size,num)
        assert '\ufffd' not in text and len(text)>600,(size,num,len(text))
    q=next(i for i,t in enumerate(texts) if 'Practice questions' in t)
    key=next(i for i,t in enumerate(texts) if 'Answer key' in t)
    assert q=={'hamming':1,'mcq':0}.get(size,9) and key>q
    for pages in [texts[q:key],texts[key:]]:
        ids=[int(x) for x in re.findall(r'(?m)^([1-9]\d{0,2})\.\s', '\n'.join(pages))]
        assert ids==list(range(1,n+1)), (len(ids),[x for x in range(1,n+1) if x not in ids])
    print(path, len(doc), 'pages,',n,'questions and answers, key starts on page',key+1)
