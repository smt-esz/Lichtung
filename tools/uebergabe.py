"""Hilfe für die Nachtschicht: setzt in UEBERGABE.md den Abschnitt "Stand der Nacht" (aus einer Datei)
und ersetzt Teil C durch die aktuelle PLAN.md. Aufruf: python3 tools/uebergabe.py <stand.md>"""
import sys,re
u=open('UEBERGABE.md').read();plan=open('PLAN.md').read();stand=open(sys.argv[1]).read().strip()
kopf='## Teil C: PLAN.md (Stand bei Übergabe)'
vor=u.split(kopf)[0]
block='### Stand der Nacht (nach jedem Schub nachgeführt)\n'+stand+'\n\n'
if '### Stand der Nacht' in vor:
  vor=re.sub(r'### Stand der Nacht.*?\n(?=### )',block,vor,flags=re.S)
else:
  vor=vor.replace('### Schritt 1:',block+'### Schritt 1:',1)
open('UEBERGABE.md','w').write(vor+kopf+'\n\n'+plan)
