#!/usr/bin/env python3
"""Hilfe für die Veröffentlichung ins Arbeitsstand-Artefakt: baut die Artefakt-index.html (mit data-werkstatt und claude:search)
und gibt die Liste der Dateien aus, die sich gegenüber der Liste des Artefakts (JSON von list_files, Datei als Argument) geändert haben.
Aufruf: python3 tools/artefakt-dateien.py <list_files.json> <ausgabeordner>"""
import json,sys,hashlib,os,re
wurzel=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
liste,aus=sys.argv[1],sys.argv[2]
# Argument: list_files-JSON, oder "alle", oder ein Git-Stand (dann nur, was sich seitdem geändert hat)
import subprocess
if liste=='alle':alt={}
elif os.path.exists(liste):alt={f['path']:f.get('sha256') for f in json.load(open(liste))['files']}
else:
  geaendert=set(subprocess.run(['git','diff','--name-only',liste,'--'],cwd=wurzel,capture_output=True,text=True).stdout.split())
  alt=None
sw=open(os.path.join(wurzel,'sw.js')).read()
block=sw[sw.index('const DATEIEN=['):sw.index('];',sw.index('const DATEIEN=['))]
pfade=[p for p in re.findall(r"'([^']+)'",block) if p!='./']+['sw.js']
html=open(os.path.join(wurzel,'index.html')).read()
html=html.replace('<html lang="de">','<html lang="de" data-werkstatt>',1)
html=html.replace('<title>Lichtung</title>','<title>Lichtung</title>\n<meta name="claude:search" content="Arbeitsstand der Lichtung, einer ruhigen Pixel-Landschaft, die mit kleinen täglichen Gewohnheiten wächst. Man trägt Stimmung und Aktivitäten ein, und auf einer Karte wachsen Häuser, Pflanzen und Tiere. Werkstatt mit Testknöpfen.">',1)
# Im Artefakt ein kleiner Verweis auf die Übersicht der Nachtschicht, falls es sie gibt
if os.path.exists(os.path.join(aus,'nachtschicht.html')):
  html=html.replace('</body>','<a href="nachtschicht.html" style="position:fixed;left:8px;bottom:8px;z-index:99;font:12px system-ui;color:#fff;background:rgba(40,30,60,.7);padding:4px 8px;border-radius:8px;text-decoration:none">Nachtschicht</a>\n</body>',1)
os.makedirs(aus,exist_ok=True)
open(os.path.join(aus,'index.html'),'w').write(html)
neu=[]
for p in pfade:
  q=os.path.join(aus,'index.html') if p=='index.html' else os.path.join(wurzel,p)
  h=hashlib.sha256(open(q,'rb').read()).hexdigest()
  if (alt is None and (p in geaendert or p in ('index.html','sw.js'))) or (alt is not None and alt.get(p)!=h):neu.append({'as':p,'path':q})
print(json.dumps(neu,ensure_ascii=False))
