"""Monta os clipes BN_C de bonecos.js a partir do pacote KayKit Adventurers (Kay Lousberg, licença CC0):
https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0
Uso: python3 montar-bonecos.py <caminho do Rogue.glb> ; imprime a tabela BN_L e o texto de BN_C (precisa de numpy)."""
import base64, json, struct, sys
import numpy as np

b = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]; N = j['nodes']
par = {c: i for i, x in enumerate(N) for c in x.get('children', [])}; nm = {x.get('name'): i for i, x in enumerate(N)}; AN = {a['name']: a for a in j['animations']}
BN = ['hips', 'spine', 'chest', 'head', 'upperarm.l', 'lowerarm.l', 'hand.l', 'upperarm.r', 'lowerarm.r', 'hand.r', 'upperleg.l', 'lowerleg.l', 'foot.l', 'upperleg.r', 'lowerleg.r', 'foot.r']
# nome no jogo, animação no pacote, quadros (0 = pose parada), repete (na pose parada: em que ponto da animação ela está)
CL = [('run', 'Running_A', 12, 1), ('walk', 'Walking_A', 10, 1), ('idle', 'Unarmed_Idle', 8, 1), ('kick', 'Unarmed_Melee_Attack_Kick', 14, 0), ('festa', 'Cheer', 12, 0), ('chao', 'Sit_Floor_Pose', 0, 0),
      ('cai', 'Death_B', 12, 0), ('abaixa', 'PickUp', 9, 0), ('salto', 'Jump_Full_Short', 12, 0), ('solta', 'Throw', 12, 0), ('segura', 'Interact', 0, .45)]


def acc(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; k = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]; dt = {5126: '<f4', 5123: '<u2', 5121: 'u1'}[a['componentType']]
    return np.frombuffer(B, dt, a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k).astype(float)


def mat(q):
    x, y, z, w = np.array(q) / np.linalg.norm(q); return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def quat(m):
    r = lambda v: np.sqrt(max(0, v)) / 2
    return np.array([np.copysign(r(1 + m[0, 0] - m[1, 1] - m[2, 2]), m[2, 1] - m[1, 2]), np.copysign(r(1 - m[0, 0] + m[1, 1] - m[2, 2]), m[0, 2] - m[2, 0]), np.copysign(r(1 - m[0, 0] - m[1, 1] + m[2, 2]), m[1, 0] - m[0, 1]), r(1 + np.trace(m))])


def glob(d, i, memo):   # posição do osso no espaço do boneco
    if i not in memo:
        x = N[i]; m = np.eye(4); m[:3, :3] = mat(d.get((i, 'rotation'), x.get('rotation', [0, 0, 0, 1]))) * np.array(d.get((i, 'scale'), x.get('scale', [1, 1, 1]))); m[:3, 3] = d.get((i, 'translation'), x.get('translation', [0, 0, 0])); memo[i] = glob(d, par[i], memo) @ m if i in par else m
    return memo[i]


def pose(a, t):
    d = {}
    for c in AN[a]['channels']:
        s = AN[a]['samplers'][c['sampler']]; k = acc(s['input'])[:, 0]; v = acc(s['output']); i = int(np.clip(np.searchsorted(k, t) - 1, 0, len(k) - 1)); q = min(i + 1, len(k) - 1); f = 0 if q == i or s.get('interpolation') == 'STEP' else np.clip((t - k[i]) / (k[q] - k[i]), 0, 1); e = v[q]
        if c['target']['path'] == 'rotation' and v[i] @ e < 0: e = -e
        d[(c['target']['node'], c['target']['path'])] = v[i] * (1 - f) + e * f
    return d


sk = j['skins'][0]; ib = {N[i]['name']: m for i, m in zip(sk['joints'], acc(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1))}; hip = np.linalg.inv(ib['hips'])[:3, 3]; raw = bytearray(); tab = []
for k, a, n, loop in CL:
    D = max(acc(s['input'])[-1, 0] for s in AN[a]['samplers'])
    for i in range(n or 1):
        d = pose(a, D * (i / (n if loop else max(1, n - 1)) if n else loop)); memo = {}
        for o in BN:
            r = (glob(d, nm[o], memo) @ ib[o])[:3, :3]; q = quat(r / np.linalg.norm(r, axis=0)); raw += np.round(q / np.linalg.norm(q) * 127).astype(np.int8).tobytes()
        h = glob(d, nm['hips'], memo)[:3, 3] - hip; raw += np.append(np.clip(np.round(h * 127), -127, 127), 0).astype(np.int8).tobytes()
    tab.append([k, n or 1, round(float(D), 2) if n else 0])
print(json.dumps(tab)); print(base64.b64encode(bytes(raw)).decode())
