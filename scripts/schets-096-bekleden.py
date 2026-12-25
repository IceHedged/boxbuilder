# Versie 0.9.6, stap F (V623; LO1, V597, V618): de schets docs/0.9.6/schets/ladetoren-bekleden.svg: in welke volgorde een
# romp van de ladetoren bekleed wordt (uitleg voor de gebruiker, 800 breed; geen schets van STOP 1).
# Gebruik: python3 scripts/schets-096-bekleden.py docs/0.9.6/schets && node scripts/svg-naar-png.cjs docs/0.9.6/schets docs/0.9.6/schets/png
import os, sys
UIT=os.path.join(sys.argv[1],"ladetoren-bekleden.svg")
W=800; H=2660
KART=("#d9d2c4","#cfc6b4","#bfb6a3"); BL=("#a9c8dc","#8fb4cc","#7ba3bd"); BIN=("#f3ecdf","#e6dac5","#dccfb8"); MAL=("#c4c4c4","#b2b2b2","#a2a2a2")
RAND="#3d3a35"; ROOD="#d2462b"; GRIJS="#6b665f"; LIN="url(#linnen)"
d=[]
def T(x,y,t,g=25,a="start",k="#222",vet=False,halo=False):
    h=' stroke="#fff" stroke-width="5" paint-order="stroke" stroke-linejoin="round"' if halo else ""
    d.append(f'<text x="{x:.1f}" y="{y:.1f}" font-size="{g}" text-anchor="{a}" fill="{k}"{" font-weight=%sbold%s"%(chr(34),chr(34)) if vet else ""}{h}>{t}</text>')
def P(pts,f,s=RAND,w=1.2,e=""):
    d.append('<polygon points="'+" ".join(f"{x:.1f},{y:.1f}" for x,y in pts)+f'" fill="{f}" stroke="{s}" stroke-width="{w}" stroke-linejoin="round"{e}/>')
def L(pts,s=RAND,w=1.5,e=""):
    d.append('<polyline points="'+" ".join(f"{x:.1f},{y:.1f}" for x,y in pts)+f'" fill="none" stroke="{s}" stroke-width="{w}" stroke-linejoin="round"{e}/>')
def wijs(x1,y1,x2,y2): L([(x1,y1),(x2,y2)],GRIJS,1.5); d.append(f'<circle cx="{x2}" cy="{y2}" r="3.5" fill="{GRIJS}"/>')
class Iso:   # gezien van rechtsvoor: x = rechts, y = naar achter, z = omhoog
    def __init__(s,ox,oy,k,om=False): s.ox,s.oy,s.k,s.om=ox,oy,k,om
    def p(s,x,y,z):
        if s.om: x,y=y,-x
        return (s.ox+(x+y)*.866*s.k, s.oy+((x-y)*.5-z)*s.k)
    def vlak(zelf,pp,f,**kw): P([zelf.p(*q) for q in pp],f,**kw)
    def blok(s,x0,x1,y0,y1,z0,z1,f,front=None,rechts=None,boven=None):
        s.vlak([(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)],boven or f[0])
        if s.om: # zichtbaar: achterkant (y1) en rechterkant (x1)
            s.vlak([(x1,y0,z0),(x1,y1,z0),(x1,y1,z1),(x1,y0,z1)],rechts or f[1])
            s.vlak([(x0,y1,z0),(x1,y1,z0),(x1,y1,z1),(x0,y1,z1)],front or f[2])
        else:
            s.vlak([(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)],front or f[1])
            s.vlak([(x1,y0,z0),(x1,y1,z0),(x1,y1,z1),(x1,y0,z1)],rechts or f[2])
    def yz(s,x,y0,y1,z0,z1,f,**k): s.vlak([(x,y0,z0),(x,y1,z0),(x,y1,z1),(x,y0,z1)],f,**k)
    def xz(s,y,x0,x1,z0,z1,f,**k): s.vlak([(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)],f,**k)
    def xy(s,z,x0,x1,y0,y1,f,**k): s.vlak([(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],f,**k)
# maten van het voorbeeld (LO1): romp 104 x 84 x 134, middendeel 168,5 x 60 x 134
def lade(i,x,y,z0,h,uit):
    y0=y+1-uit; z=z0; 
    i.blok(x+3,x+101,y0,y0+(uit if uit else 1),z,z+h,BL)
    if uit: i.xy(z+h,x+5,x+99,y0+2,y0+uit,BIN[2])
    c=x+52
    P([i.p(c-3,y0,z+h*.5),i.p(c+3,y0,z+h*.5),i.p(c+3,y0-8,z+h*.5),i.p(c-3,y0-8,z+h*.5)],"#8d7f69",w=1)
def romp(i,x,y,stand,links=True,uit=()):
    b=BL if stand!="kaal" else KART
    v=stand in("voering","planken","lades"); n=BIN if v else KART
    i.blok(x,x+104,y+82,y+84,0,134,b,front=n[1])
    i.blok(x,x+2,y,y+82,0,134,b,rechts=n[2])
    if stand!="kaal":   # de omslag van 15 aan de bovenrand
        t0=121 if v else 119
        i.xz(y+82,x+2,x+102,t0,134,BL[1],w=.8); i.yz(x+2,y,y+82,t0,134,BL[2],w=.8)
    i.blok(x+2,x+102,y,y+82,0,2,b,boven=n[0])
    if stand in("planken","lades"):
        for j in range(5):
            z=2.2+26*j
            if stand=="planken" and j<4: i.blok(x+3,x+101,y+1,y+3,z,z+23.5,MAL)
            if stand=="lades": lade(i,x,y,z+.2,22 if j<4 else 24.5,0)
            zp=z+23.6 if j<4 else 131.6
            if not(stand=="planken" and j==4): i.blok(x+2.3,x+101.7,y,y+81.5,zp,zp+2.4,BIN)
    i.blok(x+102,x+104,y,y+84,0,134,b)
    if stand=="lades":
        for j in uit: lade(i,x,y,2.4+26*j,22 if j<4 else 24.5,34)
def midden(i,af):
    b=BL if af else KART; n=BIN if af else KART
    i.blok(0,168.5,0,60,0,2,b,boven=n[0])
    i.xz(58,2,166.5,2,132,n[1])
    i.yz(2,0,58,2,132,KART[2])
    if af:
        i.xy(2,2,166.5,0,13,BL[0],w=.8)
    i.yz(2,0,10,2,132,LIN)
    if af: i.yz(2,2,58,2,132,BIN[2])   # V625: het binnenpapier over het linnen, tot 2 van de voorrand
    i.xz(0,0,2,2,132,b[1])
    i.blok(166.5,168.5,0,60,2,132,b)
    i.blok(0,168.5,0,60,132,134,b)
def toren(i,af,stand,uitl=(),uitr=()):
    midden(i,af)
    romp(i,-105,-85,stand,uit=uitl)
    if stand=="kaal":
        i.yz(-1,-11.2,-1.2,2,132,LIN)
    romp(i,169.5,-85,stand,uit=uitr)
# doorsnede van boven, romp open: de hoek van het scharnier (spleet en diktes groter getekend)
def hoek(cx,cy,midpap=False,vellen=False):
    k=8; g=2.4
    def q(x,y): return (cx+x*k, cy-y*k)
    def r(x0,x1,y0,y1,f): P([q(x0,y0),q(x1,y0),q(x1,y1),q(x0,y1)],f)
    R=128
    d.append(f'<g clip-path="url(#c{int(cy)})">'); d.append(f'<defs><clipPath id="c{int(cy)}"><circle cx="{cx}" cy="{cy}" r="{R}"/></clipPath></defs>')
    d.append(f'<rect x="{cx-R}" y="{cy-R}" width="{2*R}" height="{2*R}" fill="#fbf9f5"/>')
    r(0,2,0,20,KART[1]); r(-20,-g,-g-2,-g,KART[1]); r(-g-2,-g,-20,-g,KART[1])
    P([q(-g-1.98,-g-1.97),q(-g-.1,-g-1.97),q(-g-.1,-g-2.05),q(-g-1.98,-g-2.05)],KART[1],"none")
    S=' stroke-linecap="butt"'
    lin="#75614a"
    L([q(-g-10,-g+.45),q(-.45,-g+.45),q(-.45,10)],lin,7,S)                 # buitenstrook
    L([q(-g+.45,-g-10),q(-g+.45,-.5),q(2.45,-.5),q(2.45,10)],lin,7,S)      # binnenstrook
    pb="#3f86b0"
    if midpap:
        L([q(-1.3,0),q(-1.3,10.3),q(-.45,11),q(-.45,20)],pb,6); L([q(3.25,2),q(3.25,10.4),q(2.45,11.2),q(2.45,20)],"#c9a56a",6)   # V625: over het linnen, tot 2 van de rand
    if vellen:
        L([q(-20,-g+.45),q(-g-10.8,-g+.45),q(-g-10.2,-g+1.3),q(-g,-g+1.3)],ROOD,7)
        L([q(-g+1.3,-g),q(-g+1.3,-g-10.2),q(-g+.45,-g-10.8),q(-g+.45,-20)],ROOD,7)
    d.append('</g>'); d.append(f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" stroke="{RAND}" stroke-width="2.5"/>')
    T(cx+4.1*k,cy-5.8*k,"midden-",19,k="#222",halo=True); T(cx+4.1*k,cy-3.3*k,"deel",19,halo=True)
    T(cx-8.7*k,cy+9.4*k,"romp",19,"middle",halo=True)
    return q
def kop(y,nr,t):
    d.append(f'<line x1="24" y1="{y-46}" x2="{W-24}" y2="{y-46}" stroke="#cfc9bf" stroke-width="1.5"/>')
    d.append(f'<circle cx="50" cy="{y-9}" r="25" fill="{ROOD}"/>'); T(50,y+1,str(nr),30,"middle","#fff",True); T(90,y,t,30,vet=True)
def uitleg(y,rr):
    for n,r in enumerate(rr): T(28,y+33*n,r,25)

T(28,46,"Ladetoren: een romp bekleden",34,vet=True)
T(28,82,"Eerst het linnen, dan het papier eroverheen.",25,k=GRIJS)
# legenda
x=28
for f,t in((KART[1],"karton"),(LIN,"linnen"),(BL[1],"sierpapier"),(BIN[1],"binnenpapier")):
    d.append(f'<rect x="{x}" y="102" width="30" height="24" fill="{f}" stroke="{RAND}"/>'); T(x+38,122,t,22); x+=dict(karton=145,linnen=142,sierpapier=188,binnenpapier=0)[t]

# 1
y=196; kop(y,1,"Linnen op het kale karton")
toren(Iso(186,y+222,.93),False,"kaal")
hoek(655,y+165)
T(655,y+318,"de hoek, van boven",21,"middle",GRIJS)
uitleg(y+430,["Lijm eerst het linnen: per romp een strook binnen (10 mm","op elke plaat) en een strook buiten (half op de romp, half","op het middendeel)."])
# 2
y=770; kop(y,2,"Het middendeel helemaal af")
toren(Iso(186,y+222,.93),True,"kaal")
hoek(655,y+165,True); T(655,y+318,"de hoek, van boven",21,"middle",GRIJS)
uitleg(y+430,["Bekleed het middendeel: eerst buiten, dan binnen.","Binnen gaat het papier over het linnen, tot 2 mm van de","rand. De rompen hangen er al aan en blijven nog kaal."])
# 3
y=1344; kop(y,3,"De romp van buiten bekleden")
i=Iso(170,y+246,1.32,True)
romp_y=(0,84)
i.blok(0,2,0,84,0,134,BL,rechts=KART[1]); i.yz(2,0,82,119,134,BL[1],w=.8)
i.blok(2,102,0,82,0,2,KART)
i.blok(102,104,0,84,0,134,BL); i.blok(0,104,82,84,0,134,BL)
i.xy(134,0,104,82,84,BL[0]); 
st=' stroke-dasharray="7 5"'
i.vlak([(104,74,2),(104,84,2),(104,84,132),(104,74,132)],"none",s="#75614a",w=2,e=st)
i.vlak([(94,84,2),(104,84,2),(104,84,132),(94,84,132)],"none",s="#75614a",w=2,e=st)
L([i.p(104,84,0),i.p(104,84,134)],ROOD,6)
a=i.p(104,36,72); T(a[0],a[1],"vel 2",27,"middle",vet=True)
a=i.p(46,84,72); T(a[0],a[1],"vel 1",27,"middle",vet=True)
a=i.p(104,84,0); T(a[0],a[1]+32,"scharnierhoek",23,"middle",ROOD,True)
T(28,y+50,"de romp, van achter",21,k=GRIJS)
q=hoek(655,y+165,True,True)
T(655-90,y+165-3,"vel 1",22,"middle",ROOD,True,True); T(655+27,y+165+88,"vel 2",22,"middle",ROOD,True,True)
T(655,y+318,"de hoek, van boven",21,"middle",GRIJS)
uitleg(y+436,["Vel 1: de buitenwand en de achterwand.","Vel 2: de wand naast het middendeel.","Beide vellen stoppen op de scharnierhoek: geen flap,","geen papier over het linnen naar het middendeel.","Bij de ladeopening vouw je het papier naar binnen.","Vel 3 komt onder de bodem."])
# 4
y=2036; kop(y,4,"Binnen bekleden, dan de ladeplanken")
romp(Iso(60,y+262,1.18),0,0,"voering")
i=Iso(450,y+262,1.18); romp(i,0,0,"planken")
i.blok(2.3,101.7,0,81.5,160,162.4,BIN)
a=i.p(104,0,162); b=i.p(104,0,136); L([a,b],ROOD,4,' marker-end="url(#pijl)"')
a=i.p(52,41,162.4); T(a[0],a[1]+7,"bovenplaat",20,"middle")
a=i.p(52,1,2.2+11); d.append(f'<g transform="matrix(.866,.5,0,1,{a[0]:.1f},{a[1]:.1f})">'); T(0,6,"mal",20,"middle"); d.append("</g>")
uitleg(y+365,["Eén vel voor de bodem en de drie wanden. Dan de","ladeplanken van onder naar boven, elk op een mal.","De bovenplaat komt als laatste, gelijk met de rand."])
# 5
y=2564; kop(y,5,"De lades erin")
toren(Iso(262,y+240,1.12),True,"lades",(1,),(3,))
H=y+600
uitleg(y+500,["Bouw en bekleed elke lade en schuif haar in de romp.","Een front met een lusje ligt 1 mm achter de rand.","De rechter romp is het spiegelbeeld van de linker."])
d.append("")
kopt=f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="DejaVu Sans, Libron, sans-serif"><rect width="{W}" height="{H}" fill="#fff"/><defs><marker id="pijl" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="{ROOD}"/></marker><pattern id="linnen" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#75614a"/><path d="M0,2 H4 M2,0 V4" stroke="#a08c72" stroke-width="0.7"/></pattern></defs>'
open(UIT,"w",encoding="utf8").write(kopt+"\n".join(x for x in d if x)+"</svg>\n")
