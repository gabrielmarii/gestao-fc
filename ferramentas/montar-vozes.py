#!/usr/bin/env python3
"""Junta as falas (vozes.mp3) e os sons extras (mais.mp3) e escreve as tabelas entre as marcas <vozes> e </vozes> do trilha.js.

Uso: python3 ferramentas/montar-vozes.py <pasta com os originais> [vozes|mais]     (precisa de ffmpeg e numpy)

Os sons das partidas de sempre ficam em sons.mp3 (montar-sons.py); aqui está o que o jogo abre só na hora de tocar.
VOZES: cada gravação tem várias falas seguidas; [nome, começo, fim] em segundos, e o corte vai para o ponto mais quieto ali perto.
Nome igual ao do time no jogo entra na tabela VZT (o narrador grita o nome depois do gol); os demais, na VOZ.
"""
import re, subprocess, sys
from pathlib import Path
import numpy as np

SR, KB = 44100, 64
VAO = .16   # silêncio entre as falas: cada uma é aberta sozinha e o mp3 precisa dessa folga

FALAS = {
    'v_gols': 'gol1 .16 2.32|gol2 2.56 5.24|gol3 5.52 8.16|gol4 8.48 11.88|contra1 12.16 13.64|contra2 13.92 16.6|empate 16.87 18|virada 18.24 20.48',
    'v_lances': 'pt1 .16 1.24|pt2 1.92 3.48|sv1 4.4 5.62|sv2 6.24 7.7|sv3 8.4 9.56|wd1 10.16 11.24|wd2 11.6 13.14|atk1 13.68 14.88|atk2 15.2 16.52|atk3 17.12 18.36|cn 18.64 19.72|pen 20 22.2|passeio 22.4 23.9',
    'v_jogo': 'ini1 .15 2.68|ini2 3.04 4.48|final 5 6.76|y 7.2 8.32|r 8.8 11.12|var 11.42 13|anulado 13.28 14.4|ht 14.72 16.08|h2 16.32 18.08|_ 18.32 19.96|fim1 20.24 22.12|fim2 22.5 23.84|vitoria 24.1 25.2|campeao 25.49 28.4|vaga 28.8 30.16|pks 30.4 31.88|perdeu 32.19 33.44|converteu 33.79 34.64',
    'v_n1': 'Flamengo .15 .92|Palmeiras 1.04 1.92|Cruzeiro 2 2.84|Fluminense 2.96 3.84|Corinthians 3.92 4.84|São Paulo 4.96 5.72|Atlético-MG 5.84 7|Botafogo 7.12 8.04|Grêmio 8.16 8.76|Athletico-PR 8.8 10.2|Bahia 10.24 11.04|Santos 11.12 11.88|Vasco 11.92 12.6|Bragantino 12.64 13.52|Fortaleza 13.6 14.44|Coritiba 14.48 15.32|Vitória 15.36 16.2|Juventude 16.24 17.08|Novorizontino 17.12 18.28|Vila Nova 18.32 19.16|Internacional 19.2 20.2|Mirassol 20.24 21.04',
    'v_n2': 'Ceará .16 .88|Sport 1.04 1.8|Goiás 1.92 2.64|Criciúma 2.72 3.52|CRB 3.68 4.48|Atlético-GO 4.64 6.12|Remo 6.24 6.8|Náutico 6.96 7.6|Chapecoense 7.68 8.68|Operário-PR 8.8 9.56|São Bernardo 9.68 10.56|Cuiabá 10.64 11.4|Santa Cruz 11.44 12.36|Athletic 12.4 13.16|Ferroviária 13.28 14.12|Maringá 14.16 14.92|Inter de Limeira 14.96 16.12|Avaí 16.16 16.827|Ponte Preta 16.853 17.707|Guarani 17.733 18.427|Paysandu 18.453 19.24|Figueirense 19.28 20.187|Londrina 20.213 21|ABC 21.04 21.8|Brusque 21.84 22.52|Volta Redonda 22.56 23.467|Caxias 23.493 24.293|Ypiranga 24.347 25.08|Amazonas 25.12 26|Floresta 26.08 26.76|Nacional (URU) 26.8 27.56|Maranhão 27.6 28.4|ASA 28.48 29|Gama 29.04 29.56|Anápolis 29.6 30.36|Barra 30.4 30.92|América-MG 30.96 32.04|Ituano 32.08 32.827|Uberlândia 32.933 33.547|Goiatuba 33.573 34.56',
    'v_n3': 'Real Madrid .08 1.12|Barcelona 1.28 2.24|Atlético de Madrid 2.4 3.76|Sevilla 3.92 4.64|Manchester City 4.8 5.92|Manchester United 6.08 7.28|Liverpool 7.44 8.2|Arsenal 8.32 9|Chelsea 9.12 9.8|Tottenham 9.92 10.6|Newcastle 10.72 11.56|Aston Villa 11.68 12.6|Juventus 12.72 13.56|Milan 13.68 14.32|Inter de Milão 14.4 15.48|Napoli 15.52 16.24|Roma 16.32 16.92|Lazio 16.96 17.68|Bayern de Munique 17.76 18.76|Borussia Dortmund 18.88 20.04|Bayer Leverkusen 20.08 21.32|Paris Saint-Germain 21.36 22.52|Marseille 22.56 23.32|Lyon 23.36 24.04|Monaco 24.08 24.68|Benfica 24.72 25.56|Porto 25.6 26.24|Sporting CP 26.32 27.08|Ajax 27.12 27.8|PSV 27.84 28.76|Boca Juniors 28.8 29.8|River Plate 29.84 30.76|Racing Club 30.8 31.4|Estudiantes 31.44 32.44|Independiente 32.48 33.493|Peñarol 33.547 34.2|Colo-Colo 34.24 35.16|LDU Quito 35.28 35.96|Olimpia 36 36.68|Atlético Nacional 36.72 38.04|Al Hilal 38.08 38.92|Inter Miami 38.96 40.04',
    'v_n4': 'gol5 .16 2.08|Brasil 2.12 2.8|Argentina 3.16 3.68|Uruguai 3.76 4.4|Colômbia 4.52 5.12|Portugal 5.24 5.92|Espanha 6 6.72|França 6.88 7.36|Alemanha 7.48 8.16|Inglaterra 8.24 9.04|Itália 9.12 9.84|Holanda 9.96 10.56|Estados Unidos 10.72 11.84|México 11.88 12.56|Japão 12.64 13.36|FURIA F.C. 13.44 14.053|Fluxo FC 14.107 14.72|LOUD SC 14.96 15.36|G3X FC 15.44 16.32|Nyvelados FC 16.4 17.28|Podpah Funkbol Clube 17.44 18.8|DesimpaiN 18.88 19.76|Dendele FC 19.84 20.48|Capim FC 20.64 21.12|Dibrados FC 21.2 22',
    'v_pa': 'pa1 0 5.92|pa_casa 6.04 8.08|pa_fora 8.2 10.32|pa_pub 10.4 12.8',
    'v_tec': 'tec1 .144 1.16|tec2 1.28 2.48|tec3 2.64 4.52|tec4 4.72 6.16|tec5 6.32 7.68|tec6 7.84 9.2',
}
# nome: (laço?, corte inicial, duração, volume médio em dB, nivelar), como no montar-sons.py
MAIS = {
    'gol2': (False, .85, 6.2, -17, 0), 'gol3': (False, .9, 6.2, -17, .5), 'quase2': (False, .05, 3.3, -19, 0), 'quase3': (False, .05, 2.8, -19, 0), 'vaia2': (False, .4, 4.5, -20, 0),
    'canto2': (True, 0, 15, -21, .3), 'canto3': (True, 0, 15, -21, .3), 'bateria': (True, 0, 12, -21, .2), 'ole': (False, .2, 1.1, -18, 0), 'provoca': (False, 0, 7, -21, .3), 'contagem': (False, 0, 7, -19, 0),
    'sinal': (False, 0, 4.8, -25, .5), 'fogos': (False, 0, 7.4, -20, .4), 'trovao': (False, .1, 6.4, -20, .2), 'festa': (False, .4, 11.8, -18, .2),
    'contrato': (False, .36, 1.4, -20, 0), 'dinheiro': (False, 0, 1.5, -21, 0), 'bolas': (False, 0, 3, -21, 0), 'cameras': (False, 0, 4, -23, 0),
    'chute2': (False, 0, .4, -17, 0), 'chute3': (False, 0, .4, -17, 0), 'toque': (False, 0, .3, -19, 0), 'toque2': (False, 0, .3, -19, 0), 'toque3': (False, 0, .3, -19, 0), 'carrinho': (False, 0, .8, -20, 0), 'carrinho2': (False, 0, .8, -20, 0),
}


def ler(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).astype(np.float64)


def quieto(x, a, b):   # o ponto mais quieto entre a e b (s)
    j = int(.012 * SR); a, b = max(0, int(a * SR)), min(len(x), int(b * SR))
    if b - a < 3 * j: return (a + b) // 2
    c = np.convolve(x[a:b] ** 2, np.ones(j) / j, 'same')[j:-j]
    return a + j + int(np.argmin(c))


def passa(x, lo, hi):
    X, f = np.fft.rfft(x), np.fft.rfftfreq(len(x), 1 / SR); f[0] = 1
    return np.fft.irfft(X / np.sqrt((1 + (lo / f) ** 6) * (1 + (f / hi) ** 6)), len(x))


def eco(x, lo, hi, voltas, cauda):   # voz que sai das caixas do estádio ou da beira do campo
    y = np.concatenate([passa(x, lo, hi), np.zeros(int(cauda * SR))]); z = y.copy()
    for t, g in voltas: n = int(t * SR); z[n:] += y[:-n] * g
    return z


def nivel(x, db, teto=.9):
    v = np.abs(x) > .02 * np.abs(x).max(); x = x * 10 ** (db / 20) / np.sqrt((x[v] ** 2).mean())
    return np.where(np.abs(x) > .6, np.sign(x) * (.6 + (teto - .6) * np.tanh((np.abs(x) - .6) / (teto - .6))), x)


def pontas(x, a, z):
    a, z = int(a * SR), min(int(z * SR), len(x) // 2); x = x.copy(); x[:a] *= np.linspace(0, 1, a); x[-z:] *= np.linspace(1, 0, z); return x


def falas(pasta):
    for arq, lista in FALAS.items():
        x = ler(pasta / f'{arq}.mp3'); l = [re.match(r'(.+) (\S+) (\S+)$', s).groups() for s in lista.split('|')]; l = [(n, float(a), float(b)) for n, a, b in l]; dur = len(x) / SR
        corte = [quieto(x, max(0, l[0][1] - .1), l[0][1] + .03)] + [quieto(x, p[2] - .07, q[1] + .07) for p, q in zip(l, l[1:])] + [min(len(x), int((l[-1][2] + .12) * SR))]
        for (n, a, b), i, j in zip(l, corte, corte[1:]):
            if n == '_': continue
            y = x[i:j]; v = np.where(np.abs(y) > .012 * np.abs(y).max())[0]; y = y[max(0, v[0] - int(.015 * SR)):v[-1] + int(.04 * SR)]   # tira o silêncio das pontas
            y = eco(y, 260, 3400, [(.11, .5), (.23, .34), (.37, .22), (.55, .12)], .7) if arq == 'v_pa' else eco(y, 180, 5200, [(.06, .22), (.13, .12)], .2) if arq == 'v_tec' else y
            yield n, pontas(nivel(y, -16 if arq != 'v_pa' else -18), .006, .05), 0


def extras(pasta):
    for n, (laco, ini, dur, db, niv) in MAIS.items():
        x = ler(pasta / f'{n}.mp3')[int(ini * SR):int((ini + dur) * SR)]
        if niv:
            k = SR // 2; y = np.concatenate([x[-k:], x, x[:k]]) if laco else np.pad(x, k, mode='reflect'); c = np.concatenate([[0], np.cumsum(y * y)]); v = np.sqrt((c[2 * k:2 * k + len(x)] - c[:len(x)]) / (2 * k)) + 1e-4; x = x * (v.mean() / v) ** niv
        x = nivel(x, db, .95)
        if laco: q = int(.1 * SR); yield n, np.concatenate([x[-q:], x, x[:q]]), .1
        else: yield n, pontas(x, .002 if dur < 1 else .004, min(.35, dur * .4)), 0


def monta(itens, saida):
    partes, mapa, t = [np.zeros(int(.2 * SR))], {}, .2
    for n, x, d in itens:
        mapa[n] = (round(t + d, 3), round(len(x) / SR - 2 * d, 3)); partes += [x, np.zeros(int(VAO * SR))]; t += (len(x) + int(VAO * SR)) / SR
    som = np.concatenate(partes).astype(np.float32)
    # taxa fixa e sem reservatório: dá para abrir um pedaço do arquivo sem ler o resto
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', f'{KB}k', '-reservoir', '0', '-write_xing', '0', '-id3v2_version', '0', str(saida)], input=som.tobytes(), check=True)
    print(f'{saida.name}: {len(som) / SR:.1f} s, {saida.stat().st_size // 1024} KB'); return mapa


def main():
    pasta, raiz = Path(sys.argv[1]), Path(__file__).resolve().parent.parent; js = raiz / 'trilha.js'; s = js.read_text()
    tab = lambda nome, m: f'const {nome} = {{ ' + ', '.join(f"{k if re.fullmatch(r'[A-Za-z_][A-Za-z_0-9]*', k) else repr(k)}: [{a:g}, {d:g}]" for k, (a, d) in m.items()) + ' };'
    def troca(nome, m):
        nonlocal s; s, n = re.subn(rf'const {nome} = \{{.*?\}};', lambda _: tab(nome, m), s, count=1); assert n, nome
    if 'mais' not in sys.argv[2:]:
        m = monta(falas(pasta), raiz / 'vozes.mp3'); time = lambda k: k[0].isupper(); troca('VOZ', {k: v for k, v in m.items() if not time(k)}); troca('VZT', {k: v for k, v in m.items() if time(k)})
    if 'vozes' not in sys.argv[2:]: troca('MAIS', monta(extras(pasta), raiz / 'mais.mp3'))
    js.write_text(s)


main()
