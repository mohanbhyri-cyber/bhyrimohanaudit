"""Build the offline copy of Bmohanaudit: a folder that runs from disk (file://) with no internet.
Usage: python3 tools/build-offline.py <output-folder>
- PDF.js (ES module build) is converted to classic scripts; the worker runs on the page (pdfjsWorker global).
- Excel reader and tariff tables are already local (vendor/, insurance-tariffs/*.js).
- OCR of scanned pages and the AI-assist buttons still need the internet."""
import re,sys,os,shutil,subprocess
src=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));out=os.path.abspath(sys.argv[1])
if os.path.exists(out): shutil.rmtree(out)
files=subprocess.run(["git","-C",src,"ls-files"],capture_output=True,text=True).stdout.split("\n")
for f in [x for x in files if x and not x.startswith(("tools/","apps-script/"))]+["vendor/xlsx.full.min.js","insurance-tariffs/ma24.js","insurance-tariffs/ui24.js"]:
    p=os.path.join(src,f)
    if os.path.isfile(p): os.makedirs(os.path.dirname(os.path.join(out,f)),exist_ok=True);shutil.copy(p,os.path.join(out,f))
def classic(text,glob):
    text=text.replace("import.meta.url","location.href")
    m=re.search(r"export\s*\{([^}]*)\};?\s*$",text)
    body=text[:m.start()] if m else text
    if glob:
        pairs=[]
        for part in m.group(1).split(","):
            part=part.strip();a=re.match(r"(\S+)\s+as\s+(\S+)",part)
            pairs.append(f"{a.group(2)}:{a.group(1)}" if a else part)
        body+="\nwindow.pdfjsLib={"+",".join(pairs)+"};"
    return "(function(){\n"+body+"\n})();\n"
pj=os.path.join(src,"pdfjs")
open(os.path.join(out,"pdfjs","pdf.classic.js"),"w").write(classic(open(os.path.join(pj,"pdf.min.js")).read(),True))
open(os.path.join(out,"pdfjs","pdf.worker.classic.js"),"w").write(classic(open(os.path.join(pj,"pdf.worker.min.js")).read(),False))
LOADER=re.compile(r"<script type=\"module\">\s*try\{const p=await import\('\./pdfjs/pdf\.min\.js'\);.*?</script>",re.S)
NEW=('<script src="pdfjs/pdf.worker.classic.js"></script>\n<script src="pdfjs/pdf.classic.js"></script>\n'
     "<script>try{window.pdfjsLib.GlobalWorkerOptions.workerSrc='pdfjs/pdf.worker.min.js';window.__pdfOk(window.pdfjsLib);}catch(e){window.__pdfNo(e);}</script>")
for f in os.listdir(out):
    if not f.endswith(".html"): continue
    p=os.path.join(out,f);s=open(p).read()
    s=re.sub(r"<script>window\.__BUILD=.*?</script>","",s,count=1,flags=re.S)  # no online update check offline
    s2,n=LOADER.subn(NEW,s)
    open(p,"w").write(s2)
    print(f,"pdf loader replaced" if n else "")
open(os.path.join(out,"OPEN ME - index.html"),"w").write('<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=index.html"><a href="index.html">Open Bmohanaudit</a>')
print("built",out)
