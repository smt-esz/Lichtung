"""Baut die Seite für das Übergabe-Artefakt aus UEBERGABE.md (Text zum Kopieren mit einem Knopf).
Aufruf: python3 tools/uebergabe-html.py <ausgabe.html> <überschrift>"""
import sys,html
aus,titel=sys.argv[1],sys.argv[2]
t=html.escape(open('UEBERGABE.md').read())
open(aus,'w').write('''<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lichtung Übergabe</title>
<meta name="claude:search" content="Übergabetext für die nächste Arbeitssitzung an der Pixel-Landschafts-App Lichtung. Ein langer Text zum Kopieren mit einem Knopf, der alles in die Zwischenablage legt. Dunkle, ruhige Seite in Waldgrün und Lila.">
<style>
:root{color-scheme:dark;--bg:#13201b;--ink:#ece4d4;--mute:#a9a596;--acc:#cdbbf0}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 system-ui,-apple-system,sans-serif}
header{position:sticky;top:0;display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:14px max(4vw,16px);background:rgba(19,32,27,.94);border-bottom:1px solid rgba(205,187,240,.2)}
h1{font:600 20px/1.2 Georgia,serif;margin:0;flex:1}
button{min-height:44px;padding:8px 18px;border:0;border-radius:999px;background:var(--acc);color:#1d1830;font:600 16px system-ui,sans-serif;cursor:pointer}
button:focus-visible{outline:2px solid #fff;outline-offset:2px}
#status{color:var(--mute);font-size:14px;width:100%}
#status:empty{display:none}
pre{margin:0;padding:18px max(4vw,16px) 60px;white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.5 ui-monospace,Menlo,monospace}
</style></head><body>
<header><h1>'''+html.escape(titel)+'''</h1><button type="button" id="kopie">Alles kopieren</button><span id="status" aria-live="polite"></span></header>
<pre id="text">'''+t+'''</pre>
<script>{
const knopf=document.getElementById('kopie'),status=document.getElementById('status'),text=document.getElementById('text');
knopf.addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(text.textContent);status.textContent='Kopiert.'}
  catch{const r=document.createRange();r.selectNodeContents(text);const s=getSelection();s.removeAllRanges();s.addRange(r);status.textContent='Der Text ist markiert. Jetzt mit Kopieren übernehmen.'}
});
}</script>
</body></html>
''')
