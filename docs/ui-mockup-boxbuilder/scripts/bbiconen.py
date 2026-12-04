# Iconen voor Boxbuilder 3D Suite, zelfde regels als StabApp (raster 24, lijn 2,5, pijlpunt 6,5 x 4,5).
# Begrip-iconen: tweetonig. Context (class c) dun en licht, het begrip zelf vol (2,5).
import math, os, sys
UIT=sys.argv[1]; os.makedirs(UIT,exist_ok=True)
PB,PL=6.5,4.5
def f(v):
    s=f"{v:.2f}".rstrip("0").rstrip("."); return "0" if s in("-0","") else s
def norm(dx,dy): n=math.hypot(dx,dy); return dx/n,dy/n
def kop(tip,r,schaal=1.0):
    dx,dy=norm(*r); l=PL*schaal; h=PB*schaal/2
    bx,by=tip[0]-l*dx,tip[1]-l*dy; px,py=-dy,dx
    pts=[tip,(bx+h*px,by+h*py),(bx-h*px,by-h*py)]
    return f'<path class="v" d="M{f(pts[0][0])} {f(pts[0][1])}L{f(pts[1][0])} {f(pts[1][1])}L{f(pts[2][0])} {f(pts[2][1])}Z"/>',(bx+0.6*dx,by+0.6*dy)
def pijl(a,b,schaal=1.0,sw=None):
    poly,base=kop(b,(b[0]-a[0],b[1]-a[1]),schaal)
    w=f' stroke-width="{sw}"' if sw else ""
    return f'<path{w} d="M{f(a[0])} {f(a[1])}L{f(base[0])} {f(base[1])}"/>'+poly
def dpijl(a,b,schaal=0.8,sw=2):
    m=((a[0]+b[0])/2,(a[1]+b[1])/2); return pijl(m,a,schaal,sw)+pijl(m,b,schaal,sw)
def boogpijl(p0,c1,c2,tip):
    r=(tip[0]-c2[0],tip[1]-c2[1]); poly,b=kop(tip,r); sx,sy=b[0]-tip[0],b[1]-tip[1]
    return f'<path d="M{f(p0[0])} {f(p0[1])}C{f(c1[0])} {f(c1[1])} {f(c2[0]+sx)} {f(c2[1]+sy)} {f(b[0])} {f(b[1])}"/>'+poly
def p(d,vol=False,c=False): return f'<path {"class=\"v\" " if vol else ""}{"class=\"c\" " if c else ""}d="{d}"/>'
def r_(x,y,w,h,vol=False,c=False,rx=0): return f'<rect {"class=\"v\" " if vol else ""}{"class=\"c\" " if c else ""}x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}"{f" rx=\"{rx}\"" if rx else ""}/>'
def o(x,y,r,vol=False,c=False): return f'<circle {"class=\"v\" " if vol else ""}{"class=\"c\" " if c else ""}cx="{f(x)}" cy="{f(y)}" r="{f(r)}"/>'
I={}
import sys as _s; _s.path.insert(0,'/home/claude/mock'); from trace import trace as _tr
D='stroke-width="1.6" stroke-linecap="round"'
KAST_D="M3.6 2.6H8.9C9.7 2.6 10.1 2.95 10.35 3.5L10.55 3.9499999999999997Q10.75 4.3 11.2 4.3H12.8Q13.25 4.3 13.45 3.9499999999999997L13.65 3.5C13.9 2.95 14.3 2.6 15.1 2.6H20.4Q21 2.6 21 3.2V6.3Q21 7.6 19.7 7.6H4.3Q3 7.6 3 6.3V3.2Q3 2.6 3.6 2.6ZM3.6 8.9H8.9C9.7 8.9 10.1 9.25 10.35 9.8L10.55 10.25Q10.75 10.6 11.2 10.6H12.8Q13.25 10.6 13.45 10.25L13.65 9.8C13.9 9.25 14.3 8.9 15.1 8.9H20.4Q21 8.9 21 9.5V12.6Q21 13.9 19.7 13.9H4.3Q3 13.9 3 12.6V9.5Q3 8.9 3.6 8.9ZM3.6 15.2H8.9C9.7 15.2 10.1 15.549999999999999 10.35 16.099999999999998L10.55 16.549999999999997Q10.75 16.9 11.2 16.9H12.8Q13.25 16.9 13.45 16.549999999999997L13.65 16.099999999999998C13.9 15.549999999999999 14.3 15.2 15.1 15.2H20.4Q21 15.2 21 15.799999999999999V18.9Q21 20.2 19.7 20.2H4.3Q3 20.2 3 18.9V15.799999999999999Q3 15.2 3.6 15.2Z"
# ---------- gereedschap
I["penseel"]=_tr("penseel",0)
I["pipet"]=_tr("pipet",0)
I["papier-draaien"]=r_(3,10,11,11)+boogpijl((8,6.2),(13,1.8),(20,4),(20.6,11.6))
I["sluiting"]=_tr("sluiting",0)
I["deellijn"]=p("M3.5 5.8V20.5H18.2Z")+p("M5.8 3.5H20.5V18.2Z")
I["vakken"]=r_(3,3,18,18)+p("M12 3V21M12 12H21")
I["meten"]=p("M3 7V17M21 7V17")+dpijl((4.4,12),(19.6,12),0.85,2.5)
# ---------- weergave
def kubus(cx=12,cy=12,s=9):
    a=s*0.866; h=s*0.5
    top=(cx,cy-s); return p(f"M{f(cx)} {f(cy-s)}L{f(cx+a)} {f(cy-h)}V{f(cy+h)}L{f(cx)} {f(cy+s)}L{f(cx-a)} {f(cy+h)}V{f(cy-h)}Z")+p(f"M{f(cx-a)} {f(cy-h)}L{f(cx)} {f(cy)}L{f(cx+a)} {f(cy-h)}M{f(cx)} {f(cy)}V{f(cy+s)}")
I["drie-d"]=kubus()
I["uitslag"]=p("M9 3H15V9H21V15H15V21H9V15H3V9H9Z")+p("M9 9H15V15H9Z",c=True)
I["vellen"]=p("M8 3H21V16")+r_(3,8,13,13)
I["bovenaanzicht"]=r_(3.5,13,17,8)+pijl((12,1.5),(12,11))
I["scharnier"]=_tr("scharnier",0)
I["open-dicht"]=_tr("open",0,vul=True)
I["maten-tonen"]=p("M4 2.5V9.5M20 2.5V9.5")+dpijl((5.3,6),(18.7,6),0.8,2.5)+r_(4,13,16,8)
# ---------- bibliotheek
def _blok(x0,y0,x1,y1,vol=False):
    h=1.25
    if vol: return f'<rect class="v" x="{f(x0)}" y="{f(y0)}" width="{f(x1-x0)}" height="{f(y1-y0)}" rx="2.4"/>'
    return f'<rect x="{f(x0+h)}" y="{f(y0+h)}" width="{f(x1-x0-2*h)}" height="{f(y1-y0-2*h)}" rx="1.4"/>'
# templates: naar img/icons/suite/templates.png (5 dec), twee blokken vol, twee open
I["templates"]=_blok(2,2,10.6,8.4,True)+_blok(2,10.8,10.6,22)+_blok(13.4,2,22,13.2)+_blok(13.4,15.6,22,22,True)
I["ontwerpen"]=p("M3 5.5H9.5L11.8 8H21V20H3Z")+p("M8.5 14H15.5M12 10.5V17.5")
I["papier"]=_tr("papier",4)  # img/icons/suite/papier.png (5 dec), lijn iets dikker
# ---------- groepen en vensters
I["kast"]=f'<path fill="currentColor" stroke="none" d="{KAST_D}"/>'+r_(4.6,20.2,2.2,1.6,True)+r_(17.2,20.2,2.2,1.6,True)
I["lade"]=_tr("la",10)
I["deur"]='<path fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" fill-rule="evenodd" d="M4.2 4.6L12.7 2.6V21.4L4.2 19.4ZM11 11.05A0.95 0.95 0 1 0 11 12.95A0.95 0.95 0 1 0 11 11.05Z"/>'+p("M14 4.8H17.9Q19.2 4.8 19.2 6.1V17.9Q19.2 19.2 17.9 19.2H14")
I["materiaal"]=p("M3 5H21")+r_(3,9,18,9,True)
I["profiel"]=p("M5 3V21M12 3V21M19 3V21",c=True)+r_(2.8,13,4.4,4,True)+r_(9.8,6,4.4,4,True)+r_(16.8,15,4.4,4,True)
I["stuklijst"]=r_(3,4,4.5,4.5,True)+r_(3,10,4.5,4.5,True)+r_(3,16,4.5,4.5,True)+p("M10 6.2H21M10 12.2H21M10 18.2H18")
I["bekleding"]=p("M2.9 11.2H15.8V18.2H2.9ZM2.9 11.2L7.9 5.8H21.1L15.8 11.2M15.8 18.2L21.1 13.1V5.8")+f'<path {D} d="M4.3 12.5L6.6 14.7L4.3 16.9M14.4 12.5L12.1 14.7L14.4 16.9M6.6 14.7H8.5M10.2 14.7H12.1"/>'
I["vrij"]=kubus(10,13,8)+r_(15.2,7.4,3.4,3.4,True)+pijl((17,9),(22,4),0.8,2.5)
I["grijsbord"]=p("M3 11L9 6H21L15 11Z")+p("M3 11V15H15V11M15 15L21 10V6")
I["linnen"]=_tr("linnen",0)
I["looprichting"]=p("M3 6H13M3 12H13M3 18H13")+pijl((18.5,21),(18.5,3),0.85,2.5)

# ---------- begrippen (tweetonig): kist in cabinetprojectie, context licht
K="M3 10H15V21H3ZM3 10L9 4H21L15 10M15 21L21 15V4"
def kist(): return p(K,c=True)
def h(d): return f'<path stroke-linecap="round" d="{d}"/>'
I["b-x"]=kist()+h("M3 21H15")
I["b-z"]=kist()+h("M15 21L21 15")
I["b-y"]=kist()+h("M15 10V21")
I["b-lengte"]=r_(2.5,8.5,19,7,c=True)+dpijl((5,12),(19,12),0.75,2.5)
I["b-dikte"]=p("M2 9H22M2 15H22",c=True)+pijl((12,1.5),(12,7.6),0.75,2.5)+pijl((12,22.5),(12,16.4),0.75,2.5)
I["b-speling"]=p("M3 3V21H21V3",c=True)+r_(9,7.5,6,13.5,c=True).replace('x=', 'fill="currentColor" x=',1)+h("M6 9V17M18 9V17")
I["b-uitsteek"]=r_(4,11,12,10,c=True)+p("M4 7H16",c=True)+h("M16 7H21")
I["b-omslag"]=r_(3,9,14,6,c=True)+h("M3 5.8H17.2C19.6 5.8 20.6 6.8 20.6 9.2V14.8C20.6 17.2 19.6 18.2 17.2 18.2H11")
I["b-flap"]=p("M3 4V20H14V4Z",c=True)+h("M14 6.5L20.5 9V15L14 17.5")
I["b-spleet"]=r_(2.5,5,7,14,c=True)+r_(14.5,5,7,14,c=True)+h("M9.5 12H14.5")
I["b-overlap"]=r_(3,6,11,12,c=True)+r_(10,6,11,12,c=True)+r_(10,6,4,12,True)
I["b-straal"]=o(12,12,9,c=True)+o(12,12,1.8,True)+h("M12 12L19.4 7.6")
I["b-hoek"]=p("M3 20H21M3 20L16 5",c=True)+h("M12 20A9 9 0 0 0 9.2 13.6")
I["b-aantal"]=r_(4,3,16,18)+f'<path {D} d="M5.25 9H18.75M5.25 15H18.75"/>'
I["b-terug"]=p("M3 3H21M3 21H21M21 3V21",c=True)+h("M15.5 6V18")
I["b-punt"]=r_(3,3,18,18,c=True)+p("M12 21L3 3M12 21L21 3",c=True)+o(12,20,2.6,True)
I["b-binnen"]=p("M3 4V20H21V4",c=True)+dpijl((5,13),(19,13),0.8,2.5)
I["b-buiten"]=p("M6 9V20H18V9",c=True)+p("M3 3V20M21 3V20",c=True)+dpijl((4.4,5.5),(19.6,5.5),0.8,2.5)
I["b-inhoud"]=p("M3 7V21H21V7",c=True)+r_(7,4,10,14,True)+p("M9 7.5H15",False).replace("<path",'<path stroke="var(--bg,#faf5ea)" stroke-width="1.4"')
I["b-afgeleid"]=_tr("lock",0)
for n,inh in I.items():
    import re as _re
    ctx=_re.findall(r'<[a-z]+ class="c" [^>]*/>',inh)
    for c_ in ctx: inh=inh.replace(c_,'',1)
    if ctx: inh='<g opacity="0.34">'+''.join(c_.replace('class="c" ','') for c_ in ctx)+'</g>'+inh
    inh=inh.replace('class="v"','fill="currentColor" stroke="none"')
    open(os.path.join(UIT,n+".svg"),"w").write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="butt" stroke-linejoin="round">'+inh+'</svg>\n')
print(len(I))
