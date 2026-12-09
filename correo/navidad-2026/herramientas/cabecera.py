import random
W,H=1200,440
g='#e2b850'; bg='#1a1614'
random.seed(7)
stars=[]
for i in range(70):
    x=random.uniform(20,W-20); y=random.uniform(15,300)
    if abs(x-600)<230 and y>60: continue
    r=random.choice([1.2,1.6,2,2.4]); o=random.choice([.25,.4,.55,.7])
    stars.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r}" fill="#eee3c9" opacity="{o}"/>')
cols=[(-160,265),(-105,200),(-52,150),(52,160),(105,215),(160,280),(0,112)]
paths=[]
for dx,top in cols:
    bx=600+dx*0.12
    d=f'M{bx:.0f},432 C{bx:.0f},392 {600+dx},400 {600+dx},350 L{600+dx},{top}'
    paths.append(f'<path d="{d}" stroke="{g}" stroke-width="40" stroke-linecap="round" fill="none"/>'
                 f'<path d="{d}" stroke="{bg}" stroke-width="35" stroke-linecap="round" fill="none"/>'
                 f'<path d="M{600+dx},{top+6} L{600+dx},392" stroke="{g}" stroke-width="1.6" opacity=".45" fill="none"/>')
def estrella(cx,cy,R,r):
    import math
    pts=[]
    for k in range(8):
        a=math.pi/2+k*math.pi/4; rr=R if k%2==0 else r
        pts.append(f'{cx+rr*math.cos(a):.1f},{cy-rr*math.sin(a):.1f}')
    return ' '.join(pts)
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
<rect width="{W}" height="{H}" fill="{bg}"/>
<radialGradient id="h" cx="600" cy="62" r="170" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="{g}" stop-opacity=".22"/><stop offset="1" stop-color="{g}" stop-opacity="0"/></radialGradient>
<circle cx="600" cy="62" r="170" fill="url(#h)"/>
{''.join(stars)}
<path d="M0,410 C180,396 330,418 470,404 L730,404 C880,420 1030,396 1200,408" stroke="#d9c7a2" stroke-width="1.6" opacity=".35" fill="none"/>
{''.join(paths)}
<polygon points="{estrella(600,60,30,7)}" fill="{g}"/>
<polygon points="{estrella(600,60,14,4).replace(' ',' ')}" fill="#fcf8d2" transform="rotate(45 600 60)" opacity=".9"/>
</svg>'''
open('cabecera.svg','w').write(svg)
