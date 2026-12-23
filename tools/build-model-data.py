"""Build the inputs of the live accessibility model and the hero globe.

Only needed when a source is updated: the site itself has no build step.
Usage:  python tools/build-model-data.py <folder with the source files> .
Needs numpy and Pillow. See data/README.md for what each source file is and where to get it.
"""
import os
import sys,json,gzip,shutil,numpy as np
from PIL import Image
R=os.path.abspath(sys.argv[2]); os.chdir(sys.argv[1])
pop=np.array(Image.open('pop.tif')).astype(float); H,W=pop.shape
res=1/120; west,north=32.67374987293053,-9.358749747713716
mask=pop>=0; total=pop[mask].sum()
def fr(f):
    a=np.array(Image.open(f)).astype(float)
    r=np.floor((-9.2-(north-(np.arange(H)+.5)*res))/res).astype(int); c=np.floor((west+(np.arange(W)+.5)*res-32.5)/res).astype(int)
    a=a[np.ix_(r,c)]; return np.clip(np.round(255*np.log(a/.0005)/np.log(500)),0,255).astype('u1')
# Round to whole people, carrying the remainder along each row so the national total is preserved
u=np.full((H,W),65535,'<u2'); carry=0.
for y in range(H):
    for x in np.nonzero(mask[y])[0]:
        v=pop[y,x]+carry; k=int(np.floor(v+.5)); k=max(k,0); carry=v-k; u[y,x]=k
print('total',total,'encoded',u[mask].sum(dtype=np.int64),'max',u[mask].max())
def save(n,b): 
    z=gzip.compress(b,9,mtime=0); open(f'{R}/data/{n}','wb').write(z); print(n,len(z))
save('mwi-pop.bin.gz',u.tobytes()); save('mwi-motor.bin.gz',fr('fr_Motorized.tif').tobytes()); save('mwi-walk.bin.gz',fr('fr_Walking_Only.tif').tobytes())
# dots: systematic sampling along a Morton curve, 1 dot = 2,500 people
ys,xs=np.nonzero(mask&(pop>0))
def sp(v):
    v=v.astype(np.int64)
    for s,m in ((8,0x00FF00FF),(4,0x0F0F0F0F),(2,0x33333333),(1,0x55555555)): v=(v|(v<<s))&m
    return v
o=np.argsort(sp(xs)|(sp(ys)<<1)); xs,ys=xs[o],ys[o]; cs=np.cumsum(pop[ys,xs]); n=int(total//2500)
i=np.searchsorted(cs,(np.arange(n)+.5)*2500); rng=np.random.default_rng(7)
d=np.stack([(xs[i]+rng.random(n))*64,(ys[i]+rng.random(n))*64],1).astype('<u2'); save('mwi-dots.bin.gz',d.tobytes()); print('dots',n)
E=json.load(open('hosp.json',encoding='utf8'))['elements']+json.load(open('h2.json',encoding='utf8'))['elements']
want={'Queen Elizabeth Central Hospital':0,'Zomba Central Hospital':0,'Mzuzu Central Hospital':0,'Ntchisi Hospital':'Ntchisi District Hospital','Dedza Hospital':'Dedza District Hospital','Mwanza Hospital':'Mwanza District Hospital'}
F={}
for e in E:
    nm=e['tags'].get('name','')
    la=e.get('lat') or e['center']['lat']; lo=e.get('lon') or e['center']['lon']
    if nm=='Kamuzu Central Hospital' and la<-15: continue   # mis-tagged node near Migowi, Phalombe
    if nm in want or nm=='Kamuzu Central Hospital' or 'district hospital' in nm.lower():
        n2=(want.get(nm) or nm).replace(' (KDH)','').replace('kasungu','Kasungu').replace('NKHOTAKOTA DISTRICT HOSPITAL','Nkhotakota District Hospital').replace('Nkhata District','Nkhata Bay District')
        F[n2]=[n2,round(lo,4),round(la,4)]
F=sorted(F.values()); print(len(F),[f[0] for f in F])
# Mission (CHAM), community and rural hospitals: named, general hospitals only. OSM also tags many
# health centres, clinics and single wards as hospitals, so this list is picked by hand.
MORE=["Nkhoma Hospital", "St Gabriel Mission Hospital", "Mlambe Hospital", "Trinity Hospital / Nursing and Midwifery Training Centre", "St. Montfort Hospital", "Daeyang Luke Hospital", "St Luke's Hospital", "David Gordon Memorial Hospital", "St. John's Hospital", "Loudon Hospital", "Mvera Mission Hospital", "Likuni", "Pirimiti Community Hospital", "Comfort Community Hospital", "Koche Hospital", "Monkey Bay Community Hospital", "Lisungwi Community Hospital", "Ngabu Rural Hospital", "Mponela Rural Hospital", "Kochilira Rural Hospital"]
X={}
for e in E:
    nm=e['tags'].get('name','')
    if nm in MORE: X[nm]=[nm.split(' / ')[0],round(e.get('lon') or e['center']['lon'],4),round(e.get('lat') or e['center']['lat'],4)]
assert len(X)==len(MORE); X=sorted(X.values())
json.dump({'w':W,'h':H,'west':west,'north':north,'res':res,'people':int(total),'perDot':2500,'facilities':F,'more':X},open(f'{R}/data/mwi.json','w'),separators=(',',':'))
P=[f['properties'] for f in json.load(open('ne_places.json',encoding='utf8'))['features']]
c=sorted([[round(p['longitude'],1),round(p['latitude'],1),round(p['pop_max']/1e6,2)] for p in P if p['pop_max']>250000],key=lambda r:-r[2]); print('cities',len(c))
json.dump(c,open(f'{R}/data/cities.json','w'),separators=(',',':'))
shutil.copy('world.json',f'{R}/data/world-110m.json')
