# Zet de iconen van de gebruiker (img/icons/suite, 512 px, zwart) om naar SVG in het raster van 24 (veilige zone 20).
import sys, numpy as np, potrace
from PIL import Image, ImageFilter
import os
BRON=os.environ.get("SUITE", "img/icons/suite/")  # uitvoeren vanuit de map van de repo
def f(v): s=f"{v:.2f}".rstrip("0").rstrip("."); return "0" if s in("-0","") else s
def trace(naam, dikker=0, zone=20.0, vul=False):
    im=Image.open(BRON+naam+".png").convert("RGBA").getchannel("A")
    if dikker: im=im.filter(ImageFilter.MaxFilter(dikker*2+1))
    a=np.array(im)>128
    if vul:
        from scipy.ndimage import binary_fill_holes
        a=binary_fill_holes(a)
    ys,xs=np.where(a); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    s=zone/max(x1-x0,y1-y0); ox=12-(x0+x1)/2*s; oy=12-(y0+y1)/2*s
    T=lambda p:(f(p.x*s+ox),f(p.y*s+oy))
    paths=potrace.Bitmap(~a).trace(turdsize=8,alphamax=1.0,opticurve=True,opttolerance=0.2)
    d=[]
    for c in paths:
        x,y=T(c.start_point); d.append(f"M{x} {y}")
        for seg in c.segments:
            if seg.is_corner:
                a1=T(seg.c); b1=T(seg.end_point); d.append(f"L{a1[0]} {a1[1]}L{b1[0]} {b1[1]}")
            else:
                c1=T(seg.c1); c2=T(seg.c2); e=T(seg.end_point); d.append(f"C{c1[0]} {c1[1]} {c2[0]} {c2[1]} {e[0]} {e[1]}")
        d.append("Z")
    return f'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="{"".join(d)}"/>'
