import zipfile,json,collections,re
z=zipfile.ZipFile("maps.zip")
levels=[[] for i in range(4)]
for n in z.namelist():
 if 'islandgroups' in n: continue
 for f in json.loads(z.read(n))['features']:
  p=f['properties']
  if p.get('geo_level')=='SubMun':continue
  i=max(j for j in range(1,5) if f'adm{j}_en' in p)
  g=f['geometry']
  if not g:continue
  polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
  path=[]
  for poly in polys:
   for ring in poly:
    pts=[(round((x-116)*97500),round((22-y)*100000)) for x,y in ring]
    path.append('M%d %dl'%pts[0]+' '.join('%d %d'%(b[0]-a[0],b[1]-a[1]) for a,b in zip(pts,pts[1:-1]))+'z')
  levels[i-1].append([p[f'adm{i}_psgc'],p[f'adm{i}_en'],p.get(f'adm{i-1}_psgc',0),p.get('geo_level'),''.join(path)])
for i,L in enumerate(levels):
 print(len(L),collections.Counter(x[3] for x in L))
 print([(x[:4]) for x in L if not x[3]][:4])
 if i:print('missing parents',set(x[2] for x in L)-set(x[0] for x in levels[i-1]))
open('maps.js','w').write('const maps='+json.dumps(levels[:3],separators=(',',':')))
open('barangays.js','w').write('const barangays='+json.dumps(levels[3],separators=(',',':')))
