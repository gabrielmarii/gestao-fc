# Monta arenas-dados.js: planta de cada estádio (OpenStreetMap, licença ODbL) + ficha feita à mão (ferramentas/estadios.txt).
# uso: python3 montar-estadios.py <pasta com os mapas NNN.json, na ordem de estadios.txt> <saida.js>
# cada mapa é a resposta de https://api.openstreetmap.org/api/0.6/map.json?bbox=... em volta do estádio. Precisa de shapely e numpy.
# Eixos da planta: x ao longo do campo, z atravessado; z negativo é o lado leste, em frente às câmeras de TV.
import json, math, os, sys
import numpy as np
from shapely import affinity
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import polygonize, unary_union
NS = 96
LIVRE = {'Stadion Narodowy', 'Mercedes-Benz Stadium', 'Lusail', 'Veltins-Arena'}   # sem gramado no mapa, ou com ele fora do lugar

SUAVE = {'Maracanã': 6, 'Allianz Parque': 4, 'Nilton Santos': 5, 'Mangueirão': 6, 'Mineirão': 3, 'Metropolitano de Barranquilla': 3, 'Etihad Stadium': 4, 'London Stadium': 4, 'Castelão (MA)': 5, 'Volksparkstadion': 3, 'Borussia-Park': 2, 'Weserstadion': 3, 'Johan Cruyff Arena': 5, 'Philips Stadion': 3, 'Groupama Stadium': 3, 'Puskás Aréna': 3, 'Rose Bowl': 5, 'Marakana (Belgrado)': 4, 'Cairo Stadium': 4, 'José Alvalade': 3, 'Tottenham Hotspur Stadium': 2, 'Rei Fahd': 3, 'Banco Pichincha': 5, 'Rodrigo Paz Delgado': 4, 'Louis II': 3, 'Old Trafford': 2, 'Orlando Scarpelli': 3, 'Monumental de Núñez': 4, 'Monumental David Arellano': 5}   # tira rampas e portarias do contorno (medida: vizinhos da mediana)

def polys(f):
    d = json.load(open(f)); N, W, R = {}, {}, {}
    for e in d['elements']: {'node': N, 'way': W, 'relation': R}[e['type']][e['id']] = e
    la0 = np.mean([n['lat'] for n in N.values()]); lo0 = np.mean([n['lon'] for n in N.values()]); kx = 111320 * math.cos(math.radians(la0)); out = []
    xy = lambda i: ((N[i]['lon'] - lo0) * kx, (N[i]['lat'] - la0) * 110574); ok = lambda p: p if p.is_valid else p.buffer(0)
    for w in W.values():
        g = w.get('tags')
        if g and len(w['nodes']) > 3 and w['nodes'][0] == w['nodes'][-1] and all(i in N for i in w['nodes']): out.append((g, ok(Polygon([xy(i) for i in w['nodes']]))))
    for r in R.values():
        g = r.get('tags', {})
        if g.get('type') not in ('multipolygon', 'building'): continue
        L = {'outer': [], 'inner': []}
        for m in r['members']:
            if m['type'] == 'way' and m['ref'] in W and all(i in N for i in W[m['ref']]['nodes']) and m['role'] in ('outer', 'inner', 'outline', ''): L['inner' if m['role'] == 'inner' else 'outer'].append(LineString([xy(i) for i in W[m['ref']]['nodes']]))
        if not L['outer']: continue
        o = unary_union([ok(p) for p in polygonize(unary_union(L['outer']))])
        if o.is_empty: continue
        if L['inner']: o = o.difference(unary_union([ok(p) for p in polygonize(unary_union(L['inner']))]))
        out.append((g, ok(o)))
    return out

def planta(f, nome):
    P = polys(f); pit = [p for g, p in P if g.get('leisure') == 'pitch' and 4500 < p.area < 12500]
    st = [p for g, p in P if (g.get('leisure') == 'stadium' or g.get('building') == 'stadium') and p.area > 5000] or [p for g, p in P if g.get('building') in ('yes', 'roof') and p.area > 15000]; ref = unary_union(st).centroid if st else Point(0, 0)
    if pit and nome not in LIVRE:
        pit.sort(key=lambda p: p.centroid.distance(ref)); mr = pit[0].minimum_rotated_rectangle; C = mr.centroid
    elif st:
        mr = max(st, key=lambda s: s.convex_hull.area if s.convex_hull.area < 90000 else 0).convex_hull.minimum_rotated_rectangle; C = mr.centroid
    else: return None
    c = list(mr.exterior.coords); a, b = (c[0], c[1]) if math.dist(c[0], c[1]) > math.dist(c[1], c[2]) else (c[1], c[2]); ang = math.atan2(b[1] - a[1], b[0] - a[0]); nx, ny = -math.sin(ang), math.cos(ang)
    if nx < 0 and abs(nx) >= .2 or abs(nx) < .2 and ny < 0: nx, ny = -nx, -ny
    ux, uy = ny, -nx; tr = lambda p: affinity.affine_transform(p, [ux, uy, -nx, -ny, -(C.x * ux + C.y * uy), C.x * nx + C.y * ny]); campo = Polygon([(-52, -33.5), (52, -33.5), (52, 33.5), (-52, 33.5)])
    B = [(g, tr(p)) for g, p in P if p.area > 100 and (g.get('building') or g.get('building:part')) and g.get('building') not in ('house', 'apartments', 'residential', 'train_station', 'hotel', 'retail', 'office')]
    B = [p for g, p in B if p.distance(campo) < 45 and p.centroid.distance(Point(0, 0)) < 150]
    if not B: return None
    U = unary_union([p.buffer(.6) for p in B]).difference(campo.buffer(1)); I, O = [], []
    for k in range(NS):
        t = k / NS * 2 * math.pi; dx, dz = math.cos(t), math.sin(t); x = U.intersection(LineString([(0, 0), (dx * 210, dz * 210)])); seg = []
        for s in getattr(x, 'geoms', [x]):
            if s.geom_type == 'LineString' and s.length > 1: q = sorted(math.hypot(*c) for c in s.coords); seg.append([q[0], q[-1]])
        seg.sort(); borda = min(52.5 / abs(dx) if abs(dx) > 1e-6 else 1e9, 34 / abs(dz) if abs(dz) > 1e-6 else 1e9); jt = []
        for s in seg:
            if jt and s[0] - jt[-1][1] < 6: jt[-1][1] = max(jt[-1][1], s[1])
            else: jt.append(s[:])
        jt = [s for s in jt if s[0] < borda + 55 and s[1] - s[0] > 4]
        if not jt: I.append(0); O.append(0); continue
        s = max(jt, key=lambda s: s[1] - s[0]) if jt[0][1] - jt[0][0] < 7 else jt[0]; I.append(s[0]); O.append(min(s[1], borda + 105))
    med = lambda v, n: [float(np.median([v[(i + j) % NS] for j in range(-n, n + 1)])) for i in range(NS)]
    zero = [o == 0 for o in O]; mO = med(O, SUAVE.get(nome, 1)); O = [0 if z and m == 0 else m if m else 0 for z, m in zip(zero, mO)]; I = [0 if not o else i for i, o in zip(med(I, 1), O)]
    # tira do contorno o que é estreito: portões e vãos (fecha) e rampas, guaritas e prédios colados (corta)
    jan = lambda v, n, g: [g(v[(i + j) % NS] for j in range(-n, n + 1)) for i in range(NS)]
    fz = jan(jan(O, 3, max), 3, min); O = [c if c - o > 6 else o for o, c in zip(O, fz)]
    ab = jan(jan(O, 4, min), 4, max); O = [a if a and o - a > 6 else o for o, a in zip(O, ab)]; O = [0 if not o else (O[i - 1] + 2 * o + O[(i + 1) % NS]) / 4 if O[i - 1] and O[(i + 1) % NS] else o for i, o in enumerate(O)]
    vi = [i for i in range(NS) if I[i]]; I = [0 if not o else I[i] or I[min(vi, key=lambda k: min((k - i) % NS, (i - k) % NS))] for i, o in enumerate(O)]
    b36 = lambda v: (lambda n: '0123456789abcdefghijklmnopqrstuvwxyz'[n // 36] + '0123456789abcdefghijklmnopqrstuvwxyz'[n % 36])(min(1295, max(0, round(v * 4)))); return ''.join(b36(i) + b36(o) for i, o in zip(I, O)), sum(1 for o in O if o)

if __name__ == '__main__':
    aqui = os.path.dirname(os.path.abspath(__file__)); L = [l.rstrip('\n').split('|', 4) for l in open(os.path.join(aqui, 'estadios.txt'), encoding='utf-8') if l.strip() and l[0] != '#']; out = []
    for i, (nome, _, times, cap, ficha) in enumerate(L):
        f = os.path.join(sys.argv[1], '%03d.json' % i); r = planta(f, nome) if os.path.exists(f) else None
        if not r or r[1] < 30: print('sem planta:', nome, r and r[1]); r = None
        ts = ','.join(json.dumps(t, ensure_ascii=False) for t in times.split(',') if t); out.append('{nm:%s,t:[%s],c:%s,%s%s}' % (json.dumps(nome, ensure_ascii=False), ts, cap, ficha[1:-1], ',p:"%s"' % r[0] if r else ''))
    open(sys.argv[2], 'w', encoding='utf-8').write('/* Gestão FC: fichas dos estádios (arenas.js). Gerado por ferramentas/montar-estadios.py a partir de ferramentas/estadios.txt.\n   Plantas: © colaboradores do OpenStreetMap, licença ODbL 1.0 (https://www.openstreetmap.org/copyright). */\n\'use strict\';\nconst EST_D = [\n' + ',\n'.join(out) + '];\n')
