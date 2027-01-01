"""python3 tools/scatti.py <id...> — legge /tmp/reg/<id>.json e dice dove la camera scatta: accelerazione della rotazione e dello spostamento rispetto al rider."""
import sys,json,math
for id in sys.argv[1:]:
    L=json.load(open(f'/tmp/reg/{id}.json')); R=[]; n=len(L); off=[[l[1+i]-l[7+i] for i in range(3)] for l in L]; ang=lambda a,b:math.degrees(math.acos(max(-1,min(1,sum(x*y for x,y in zip(a,b))))))
    for i in range(2,n):
        a,b,c=L[i-2],L[i-1],L[i]; jr=math.dist([2*b[4+k] for k in range(3)],[a[4+k]+c[4+k] for k in range(3)])*57.3; jp=math.dist([2*off[i-1][k] for k in range(3)],[off[i-2][k]+off[i][k] for k in range(3)]); ju=math.dist([2*b[14+k] for k in range(3)],[a[14+k]+c[14+k] for k in range(3)])*57.3; w=ang(b[4:7],c[4:7])*60; R.append((jr,jp,ju,w,i))
    f=lambda k,q:sorted(r[k] for r in R)[int(q*(len(R)-1))]; print(f"{id}: rotaz. scatto p50 {f(0,.5):.2f} p99 {f(0,.99):.2f} max {f(0,1):.1f}°  spost. p99 {f(1,.99):.2f} max {f(1,1):.2f} m  rollio p99 {f(2,.99):.2f} max {f(2,1):.1f}°  vel. rotaz p99 {f(3,.99):.0f} max {f(3,1):.0f}°/s")
    LL=max(l[0] for l in L); pr=-99
    for r in sorted([r for r in R if r[0]>1.2 or r[1]>.35 or r[2]>1.5],key=lambda r:-max(r[0]/1.2,r[1]/.35,r[2]/1.5))[:int(sys.argv[0] and 9)]: l=L[r[4]]; print(f"    prog {l[0]:.0f} percorso {l[11]} {l[12]} v{l[13]:.0f} rot {r[0]:.1f} pos {r[1]:.2f} roll {r[2]:.1f} stordito {l[19]}")
