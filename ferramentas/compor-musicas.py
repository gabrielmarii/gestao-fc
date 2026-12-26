#!/usr/bin/env python3
"""Compõe as músicas do jogo (musica.mp3) e imprime a tabela MUS do trilha.js.

Uso: python3 ferramentas/compor-musicas.py [nome para gerar só um .wav em /tmp]     (precisa de ffmpeg e numpy)

Tudo é feito por conta, nota por nota: as melodias são próprias do jogo, sem gravação, sem amostra e sem hino de campeonato real.
Por isso estas músicas podem ir em qualquer versão, inclusive de loja. Música nova: uma função em PECAS.
Notas em graus da escala (0 = tônica, 7 = oitava acima); tempos em batidas.
"""
import functools, subprocess, sys
from pathlib import Path
import numpy as np

SR = 44100
ALE = np.random.default_rng(1902)
MAIOR, MENOR, FRIG, MIXO, DOR = [0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10], [0, 1, 4, 5, 7, 8, 10], [0, 2, 4, 5, 7, 9, 10], [0, 2, 3, 5, 7, 9, 10]


def filtro(x, corte, alta=False):   # passa-baixa (ou alta) no domínio da frequência
    n = len(x)
    X, f = np.fft.rfft(x, n * 2), np.fft.rfftfreq(n * 2, 1 / SR)
    g = 1 / np.sqrt(1 + (f / corte) ** 6)
    return np.fft.irfft(X * ((1 - g) if alta else g), n * 2)[:n]


def env(n, a, d, s, r, dur):   # n amostras; ataque, queda, nível, soltura (s) e quanto a nota dura
    t = np.arange(n) / SR
    e = np.where(t < a, t / a, s + (1 - s) * np.exp(-(t - a) / d))
    fim = np.interp(dur, t, e)
    return np.where(t > dur, fim * np.exp(-(t - dur) / r), e)


def serra(f, t, n=14, vib=0, v0=.25):
    fase = 2 * np.pi * f * t + vib * np.clip((t - v0) * 4, 0, 1) * np.sin(2 * np.pi * 5.4 * t)
    return sum(np.sin(k * fase + k) / k for k in range(1, min(n, int(9000 / f)) + 1))


# ---- instrumentos: (frequência, duração) -> som ----
def metal(f, d):   # naipe de metais
    n = int((d + .25) * SR); t = np.arange(n) / SR
    x = sum(serra(f * c, t, 16, .05) for c in (1, 1.004, .9965))
    e = env(n, .035, .18, .75, .06, d)
    return (filtro(x, 900 + f) * (1 - .5 * e) + filtro(x, 3800) * e * .8) * e * .2


def cordas(f, d):
    n = int((d + .5) * SR); t = np.arange(n) / SR
    return filtro(sum(serra(f * c, t, 12, .06) for c in (1, 1.006, .994, 1.0025)), 2600) * env(n, .12, .5, .8, .18, d) * .13


def coro(f, d):   # vozes em "ah"
    n = int((d + .6) * SR); t = np.arange(n) / SR
    x = sum(serra(f * c, t + p, 20, .11) for c, p in ((1, 0), (1.007, .3), (.994, .7), (1.003, 1.1)))
    y = sum(g * (filtro(x, b) - filtro(x, a)) for a, b, g in ((500, 900, 1.3), (1000, 1350, .9), (2500, 3100, .4))) + .5 * filtro(x, 420)
    return y * env(n, .16, .6, .85, .22, d) * .26


def corda(f, d, brilho=.5):   # violão ou viola (corda pinçada)
    n = int((d + .5) * SR); p = int(SR / f); b = ALE.uniform(-1, 1, p); b = brilho * b + (1 - brilho) * np.roll(b, 1)
    v = np.zeros(n + p); v[:p] = b - b.mean()
    for i in range(p, n + p, p):
        a = v[i - p:i]; k = min(p, n + p - i); v[i:i + k] = (.996 * (.5 + .5 * brilho * .6) * a + .996 * (.5 - .5 * brilho * .6) * np.roll(a, 1))[:k]
    return v[:n] * env(n, .002, 1.2, .6, .08, d) * .5


def viola(f, d):
    return corda(f, d, .9) * .6 + corda(f * 2.003, d, .9) * .35


def baixo(f, d):
    n = int((d + .12) * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)) * env(n, .008, .3, .6, .04, d) * .42


def sino(f, d):
    n = int((d + 1.2) * SR); t = np.arange(n) / SR
    return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * q) for m, a, q in ((1, 1, 2.2), (2.01, .5, 3.5), (3.01, .25, 5), (4.2, .16, 8))) * .22


def onda(f, d):   # sintetizador
    n = int((d + .15) * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * c * k * t) / k for c in (1, 1.005) for k in range(1, 16, 2) if f * k < 9000)
    return filtro(x, 3200) * env(n, .006, .15, .55, .05, d) * .2


def sanfona(f, d):
    n = int((d + .12) * SR); t = np.arange(n) / SR
    x = sum(serra(f * c, t, 12, .03) for c in (1, 1.009)) + .5 * serra(f * 2, t, 6)
    return (filtro(x, 3000) - .6 * filtro(x, 350)) * env(n, .03, .4, .85, .05, d) * .15


# ---- percussão ----
def queda(f0, f1, d, q):
    t = np.arange(int(d * SR)) / SR
    return np.sin(2 * np.pi * (f1 * t + (f0 - f1) * q * (1 - np.exp(-t / q)))) * np.exp(-t / (d / 4))


def chiado(d, a, b, q):
    n = int(d * SR); x = ALE.uniform(-1, 1, n)
    return (filtro(x, b) - filtro(x, a)) * np.exp(-np.arange(n) / SR / q)


BAT = {
    'surdo': lambda: queda(110, 58, .7, .03) * .9, 'surdo2': lambda: queda(140, 82, .5, .03) * .6, 'bumbo': lambda: queda(160, 48, .4, .025) + .1 * chiado(.4, 1500, 6000, .008),
    'caixa': lambda: chiado(.22, 900, 8000, .06) * .7 + .35 * queda(260, 185, .22, .02), 'tam': lambda: chiado(.06, 1800, 5200, .014) * .8 + .3 * queda(900, 780, .06, .01),
    'chocalho': lambda: chiado(.08, 5000, 14000, .022) * .4, 'palma': lambda: sum(np.pad(chiado(.16, 800, 3800, .03), (int(p * SR), int((.03 - p) * SR)))[:int(.18 * SR)] for p in (0, .011, .021)) * .5,
    'timpano': lambda: queda(105, 88, 1.3, .05) * .9 + .06 * chiado(1.3, 200, 1500, .02), 'prato': lambda: chiado(1.8, 3500, 15000, .45) * .45, 'tri': lambda: sino(5200, .02)[:int(.25 * SR)] * .5,
    'zabumba': lambda: queda(120, 62, .5, .03) * .9, 'bacalhau': lambda: chiado(.05, 1500, 7000, .012) * .5, 'agogo': lambda: sino(1050, .02)[:int(.22 * SR)] * .55, 'agogo2': lambda: sino(790, .02)[:int(.22 * SR)] * .55,
}


class Peca:
    def __init__(s, bpm, batidas, tom, escala, volta=False, cauda=1.6):
        s.b, s.tom, s.esc, s.volta = 60 / bpm, tom, escala, volta
        s.n = int(batidas * s.b * SR); s.buf = np.zeros((2, s.n + int(4 * SR))); s.seco = np.zeros_like(s.buf); s.fim = s.n + (0 if volta else int(cauda * SR))

    toque = staticmethod(functools.lru_cache(4000)(lambda inst, f, d: inst(f, d)))

    def f(s, g):   # grau da escala (pode ter .5 para o semitom acima)
        i = int(np.floor(g)); return s.tom * 2 ** ((s.esc[i % 7] + 12 * (i // 7) + (1 if g % 1 else 0)) / 12)

    def por(s, x, em, v, p=0, seco=False):
        i = int(em * s.b * SR)
        if i < 0: x, i = x[-i:], 0
        x = x[:s.buf.shape[1] - i]; a = (p + 1) * np.pi / 4; alvo = s.seco if seco else s.buf
        alvo[0, i:i + len(x)] += x * v * np.cos(a) * 1.3; alvo[1, i:i + len(x)] += x * v * np.sin(a) * 1.3

    def mel(s, inst, notas, em=0, v=1, p=0, oit=0, lig=.92):   # notas: [(grau, ou None na pausa, batidas)]
        for g, d in notas:
            if g is not None:
                for q in (g if isinstance(g, tuple) else (g,)): s.por(s.toque(inst, s.f(q + 7 * oit), d * s.b * lig), em, v, p)
            em += d
        return s

    def bat(s, nome, desenho, em, compassos, v=1, p=0, passo=.25):   # desenho: um caractere por passo; x forte, o fraco
        for c in range(compassos):
            for i, k in enumerate(desenho):
                if k in 'xo': s.por(BAT[nome](), em + (c * len(desenho) + i) * passo + ALE.uniform(-.008, .008), v * (1 if k == 'x' else .5), p, seco=nome not in ('timpano', 'prato', 'palma'))
        return s

    def som(s, eco=.22, tam=1.5):
        n = int(tam * SR); ir = np.stack([ALE.normal(0, 1, n) * np.exp(-np.arange(n) / SR * 5.5 / tam) for _ in range(2)]); ir = np.stack([filtro(c, 5200) for c in ir]); ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
        N = 1 << int(np.ceil(np.log2(s.buf.shape[1] + n))); m = s.buf + s.seco * .25
        w = np.fft.irfft(np.fft.rfft(m, N) * np.fft.rfft(ir, N), N)
        y = np.zeros((2, s.buf.shape[1] + n)); y[:, :s.buf.shape[1]] = s.buf + s.seco; y += w[:, :y.shape[1]] * eco
        if s.volta:   # o que passa do fim volta para o começo: o laço emenda sozinho
            r = y[:, :s.n].copy(); q = y[:, s.n:2 * s.n]; r[:, :q.shape[1]] += q; y = r
        else:
            y = y[:, :s.fim]; z = int(.5 * SR); y[:, -z:] *= np.linspace(1, 0, z) ** 1.5
        y = np.stack([filtro(c, 32, True) for c in y]); y *= 10 ** (-15 / 20) / np.sqrt((y ** 2).mean())
        return np.tanh(y * 1.05) * .92


def acorde(g): return (g, g + 2, g + 4)


# ===================== as peças =====================
def tema():   # tela inicial: samba-rock de arquibancada, 24 compassos
    s = Peca(104, 96, 220 * 2 ** (-2 / 12), MAIOR, volta=True); G = [0, 4, 5, 3] * 2 + [3, 4, 2, 5, 3, 4, 0, 0] + [0, 4, 5, 3, 3, 4, 0, 4]
    for i, g in enumerate(G):
        b = i * 4
        for k, d in ((0, .5), (.75, .25), (1.5, .5), (2.25, .25), (2.75, .5), (3.5, .4)): s.mel(corda, [(tuple(x if x < 8 else x - 7 for x in acorde(g)), d)], b + k, .34, -.35)
        s.mel(baixo, [(g - 7, 1.5), (g - 7, .5), (g - 3, 1.5), (g - 5 if i % 2 else g - 3, .5)], b, .8, 0, -1 if g > 2 else 0)
        s.mel(cordas, [(acorde(g), 4)], b, .2 if i < 8 else .34, .3)
    A = [(4, .75), (4, .25), (5, .5), (4, .5), (2, 1), (None, 1), (1, .75), (1, .25), (2, .5), (4, .5), (1, 1.5), (None, .5), (0, .75), (2, .25), (5, .5), (4, .5), (7, 1), (None, 1), (5, .5), (4, .5), (3, .5), (2, .5), (3, 1), (4, 1)]
    B = [(7, 1.5), (5, .5), (3, 1), (5, 1), (8, 1.5), (6, .5), (4, 2), (6, 1.5), (4, .5), (2, 1), (4, 1), (7, 1), (5, 1), (9, 2), (7, 1.5), (5, .5), (3, 1), (5, 1), (4, 1.5), (6, .5), (8, 1), (6, 1), (7, 4), (None, 4)]
    s.mel(sino, A, 0, .5, .2, 1); s.mel(metal, A, 16, .5, .1, 1); s.mel(metal, B, 32, .5, .1, 0); s.mel(cordas, B, 32, .5, -.3, 1); s.mel(metal, A, 64, .55, .1, 1); s.mel(sino, A, 64, .3, -.3, 2)
    s.mel(metal, [(7, 1.5), (5, .5), (3, 1), (5, 1), (8, 1), (6, 1), (4, 1), (6, 1), (7, 3), (None, 1), (4, .5), (4, .5), (5, .5), (6, .5), (8, 1)], 80, .5, .1, 0)
    s.bat('surdo', 'x.......', 2, 12, .5); s.bat('surdo2', 'x.......', 0, 12, .5)
    s.bat('surdo', '........x.....o.', 16, 20, .6); s.bat('surdo2', 'x.......', 16, 40, .5); s.bat('chocalho', 'xoxoxoxoxoxoxoxo', 0, 24, .5, .4); s.bat('tam', 'x.x.xx.x.x.x.xx.', 16, 20, .28, -.5); s.bat('caixa', 'o..oo..oo.o.x..o', 32, 16, .22, .15)
    s.bat('palma', '....x.......x...', 64, 8, .3); s.por(BAT['prato'](), 32, .35); s.por(BAT['prato'](), 64, .4)
    return s.som(.2)


def campeao():   # festa do título: fanfarra que vira samba, 8 compassos em laço
    s = Peca(126, 32, 233.08, MAIOR, volta=True); G = [0, 3, 4, 0, 5, 3, 4, 0]
    for i, g in enumerate(G): s.mel(baixo, [(g - 7, 1), (g - 7, .5), (g - 3, .5), (g - 7, 1), (g - 5, 1)], i * 4, .8, 0, -1 if g > 2 else 0); s.mel(cordas, [(acorde(g), 4)], i * 4, .32, -.3); s.mel(coro, [(acorde(g), 4)], i * 4, .22, .3)
    M = [(4, .5), (4, .25), (4, .25), (7, 1.5), (6, .5), (7, 1), (5, .5), (5, .25), (5, .25), (8, 1.5), (7, .5), (5, 1), (6, .5), (6, .25), (6, .25), (8, 1), (9, 1), (8, .5), (6, .5), (7, 3), (None, 1),
         (9, 1.5), (7, .5), (9, 1), (7, 1), (10, 1.5), (8, .5), (7, 1), (5, 1), (6, 1), (8, 1), (6, 1), (8, 1), (7, 3), (None, 1)]
    s.mel(metal, M, 0, .55, .1); s.mel(metal, [((g - 2) if g is not None else None, d) for g, d in M], 0, .3, -.3)
    s.bat('surdo', '........x.....x.', 0, 8, .7); s.bat('surdo2', 'x.......', 0, 16, .6); s.bat('caixa', 'x..oo..ox.o.x.oo', 0, 8, .3); s.bat('tam', 'x.x.xx.x.x.x.xx.', 0, 8, .3, -.5); s.bat('chocalho', 'xoxoxoxoxoxoxoxo', 0, 8, .5, .4); s.bat('agogo', 'x..x....x.x.....', 0, 8, .25, .5); s.bat('agogo2', '.....x.x.....x.x', 0, 8, .25, .5)
    s.por(BAT['prato'](), 0, .5); s.por(BAT['prato'](), 16, .4)
    return s.som(.22)


def vin(bpm, tom, esc, bat=8, **k): return Peca(bpm, bat, tom, esc, **k)


def v_liga():   # pontos corridos brasileiros: metais e bateria
    s = vin(118, 196, MAIOR); s.mel(metal, [(0, .5), (0, .25), (0, .25), (4, 1), (3, .5), (4, .5), (7, 1), (5, .5), (6, .5), (7, 3)], 0, .6, .1, 1); s.mel(metal, [(acorde(0), 2), (acorde(3), 2), (acorde(4), 1), (acorde(0), 3)], 0, .3, -.2); s.mel(baixo, [(0, 2), (3, 2), (4, 1), (0, 3)], 0, .8, 0, -1)
    s.bat('surdo', 'x.....x.x.....x.', 0, 1, .7).bat('caixa', 'x.xxx.xxx.xxxxxx', 0, 1, .3); s.bat('surdo', 'x...x...........', 4, 1, .7); return s.som()


def v_acesso():   # Séries B, C e D: a mesma família, mais corrida
    s = vin(132, 174.6, MIXO); s.mel(metal, [(0, .5), (2, .5), (4, .5), (6, .5), (7, 1), (4, .5), (6, .5), (8, 1), (7, 3)], 0, .6, .1, 1); s.mel(cordas, [(acorde(0), 2), (acorde(6), 2), (acorde(0), 4)], 0, .4, -.3); s.mel(baixo, [(0, .5)] * 4 + [(-1, .5)] * 4 + [(0, 4)], 0, .7, 0, -1); s.bat('caixa', 'x..xx..xx..xx.xx', 0, 1, .35).bat('surdo', 'x...x...x...x...', 0, 1, .6); s.por(BAT['prato'](), 5, .4); return s.som()


def v_copa():   # copa nacional: samba
    s = vin(112, 220, MAIOR); s.mel(corda, [(acorde(0), .75), (acorde(0), .75), (acorde(1), .5), (acorde(1), .75), (acorde(4), .75), (acorde(4), .5), (acorde(0), 3)], 0, .5, -.3); s.mel(metal, [(None, .5), (4, .25), (5, .25), (4, .5), (2, .5), (3, .75), (5, .75), (6, .5), (8, .5), (7, 3)], 0, .5, .2, 1); s.mel(baixo, [(0, 1.5), (0, .5), (1, 1.5), (4, .5), (0, 3)], 0, .8, 0, -1)
    s.bat('surdo2', 'x.......x.......', 0, 1, .6).bat('surdo', '....x.......x.xx', 0, 1, .7).bat('tam', 'x.x.xx.x.x.x.xx.', 0, 1, .4, -.4).bat('chocalho', 'xoxoxoxoxoxoxoxo', 0, 1, .6, .4).bat('surdo', 'x', 4, 1, .8); return s.som()


def v_lib():   # América: tambores e metais em menor que abre em maior
    s = vin(96, 146.8, MENOR); s.mel(metal, [(0, 1), (4, .5), (3, .5), (4, 1), (7, 1), (6, .5), (5, .5), (6.5, 1), (7, 3)], 0, .6, 0, 1); s.mel(coro, [((0, 2, 4), 2), ((-2, 0, 2), 2), ((-1, 1.5, 4), 1), ((0, 2.5, 4), 3)], 0, .5, -.2); s.mel(baixo, [(0, 2), (-2, 2), (-3, 1), (0, 3)], 0, .8)
    s.bat('timpano', 'x..xx..xx..xx.xx', 0, 1, .5).bat('surdo', 'x..x..x.x..x..x.', 0, 1, .5).bat('timpano', '....x', 4, 1, .8); s.por(BAT['prato'](), 5, .5); return s.som(.3, 2)


def v_sula():
    s = vin(108, 164.8, MIXO); s.mel(metal, [(4, .5), (7, .5), (6, .5), (4, .5), (5, 1), (3, .5), (5, .5), (6, .5), (8, .5), (7, 3)], 0, .55, 0, 1); s.mel(corda, [(acorde(0), .5)] * 4 + [(acorde(3), .5)] * 4 + [(acorde(-1), 1), (acorde(0), 3)], 0, .4, -.3); s.mel(baixo, [(0, 2), (3, 2), (-1, 1), (0, 3)], 0, .8); s.bat('surdo', 'x..x..x.x..x..x.', 0, 1, .7).bat('palma', '....x.......x...', 0, 1, .4).bat('surdo', '....x', 4, 1, .8); return s.som()


def v_europa():   # noite europeia: cordas e coro solenes
    s = vin(84, 174.6, MAIOR); s.mel(cordas, [((0, 4, 9), 1.5), ((3, 7, 10), 1.5), ((1, 5, 8), 1), ((4, 8, 11), 1), ((2, 5, 9), 3)], 0, .6, -.2, 0); s.mel(coro, [(9, 1.5), (10, 1), (9, .5), (8, 1), (11, 1), (9, 3)], 0, .7, .2, 0); s.mel(baixo, [(0, 1.5), (3, 1.5), (1, 1), (4, 1), (5, 3)], 0, .7, 0, -1); s.mel(cordas, [(x, .25) for x in (7, 9, 11, 9, 7, 9, 10, 12, 10, 9, 10, 12, 8, 10, 12, 10, 11, 13, 15, 13)], 0, .3, .4, 0, .6); s.bat('timpano', '............x.x.xxxxx', 0, 1, .45); s.por(BAT['prato'](), 5, .3); return s.som(.38, 2.4)


def v_europa2():   # copas europeias de quinta-feira: eletrônico escuro
    s = vin(124, 146.8, DOR); s.mel(onda, [(x, .25) for x in (0, 4, 7, 4, 2, 4, 9, 4, 0, 4, 7, 4, 3, 5, 10, 5)], 0, .5, -.4, 1, .7); s.mel(cordas, [((0, 2, 4), 2), ((3, 5, 7), 2), ((-1, 1, 3), 1), ((0, 2, 4), 3)], 0, .5, .2); s.mel(metal, [(None, 2), (7, .5), (9, .5), (10, .5), (9, .5), (8, 1), (7, 3)], 0, .5, .1); s.mel(baixo, [(0, .5)] * 4 + [(3, .5)] * 4 + [(-1, 1), (0, 3)], 0, .9, 0, -1); s.bat('bumbo', 'x...x...x...x...x...x', 0, 1, .7).bat('chocalho', '..x...x...x...x.', 0, 1, .8, .3); return s.som(.28)


def v_ingles():   # futebol inglês: banda de metais, marcha
    s = vin(120, 233.1, MAIOR); s.mel(metal, [(4, .75), (4, .25), (7, 1), (6, .5), (5, .5), (4, 1), (5, .5), (6, .5), (8, .5), (6, .5), (7, 2.5)], 0, .55, .1); s.mel(metal, [((0, 2), 2), ((3, 5), 1), ((2, 4), 1), ((1, 4), 1), ((4, 6), 1), ((0, 4), 2.5)], 0, .35, -.3); s.mel(baixo, [(0, 1), (4, 1), (3, 1), (2, 1), (1, 1), (4, 1), (0, 2.5)], 0, .7, 0, -1); s.bat('caixa', 'x.oox.oox.ooxoooxooxoooox', 0, 1, .4).bat('bumbo', 'x...x...x...x...x...x...x', 0, 1, .6); s.por(BAT['prato'](), 6, .5); return s.som(.24)


def v_espanha():   # violão e palmas, modo frígio
    s = vin(128, 164.8, FRIG); s.mel(corda, [((0, 2, 4), .5), ((0, 2, 4), .25), ((0, 2, 4), .25), ((1, 3, 5), .5), ((1, 3, 5), .5), ((2, 4, 6), .5), ((1, 3, 5), .5), ((3, 5, 7), 1), ((2, 4, 6), .5), ((1, 3, 5), .5), ((0, 2, 4, 7), 3)], 0, .5, -.25); s.mel(viola, [(7, .25), (8, .25), (7, .25), (6, .25), (7, .5), (8, .5), (9, .25), (8, .25), (7, .25), (6, .25), (5, 1), (6, .25), (5, .25), (4, .25), (5, .25), (7, 3)], 0, .5, .3); s.mel(metal, [(None, 4), (6, .5), (5, .5), (7, 3)], 0, .35, 0); s.bat('palma', 'x.xx.xx.x.xx.xx.x.x.x', 0, 1, .5, .3).bat('bumbo', 'x.......x.......x...x', 0, 1, .6); return s.som(.24)


def v_italia():   # cordas pinçadas e metais nobres
    s = vin(100, 196, MENOR); s.mel(cordas, [(x, .25) for x in (0, 4, 7, 9, 7, 4, 0, 4, 3, 5, 7, 10, 7, 5, 3, 5, 4, 6.5, 8, 11)], 0, .5, -.3, 0, .5); s.mel(metal, [(4, 1.5), (3, .5), (5, 1.5), (4, .5), (6.5, 1), (7, 3)], 0, .5, .1); s.mel(baixo, [(0, 2), (3, 2), (4, 1), (0, 3)], 0, .8, 0, -1); s.bat('timpano', 'x.......x.......xx.xx', 0, 1, .5); return s.som(.3, 2)


def v_alemanha():   # pulsação eletrônica com metais
    s = vin(130, 174.6, MENOR); s.mel(onda, [(0, .25)] * 8 + [(2, .25)] * 4 + [(-1, .25)] * 4 + [(0, 3)], 0, .5, -.2, 0, .6); s.mel(metal, [(7, .5), (4, .5), (7, .5), (9, .5), (8, 1), (6, .5), (4, .5), (7, 1), (7, 3)], 0, .55, .1); s.mel(baixo, [(0, .5)] * 4 + [(2, .5)] * 2 + [(-1, .5)] * 2 + [(0, 3)], 0, .8, 0, -1); s.bat('bumbo', 'x...x...x...x...x', 0, 1, .8).bat('caixa', '....x.......x.xx', 0, 1, .45); return s.som()


def v_franca():   # valsa leve com sanfona
    s = vin(150, 220, MAIOR, 12); s.mel(sanfona, [(4, 1), (7, 1), (6, .5), (5, .5), (6, 2), (3, 1), (5, 1), (4, .5), (3, .5), (4, .5), (6, .5), (7, 3)], 0, .8, .1); s.mel(corda, [(0, 1), ((2, 4), 1), ((2, 4), 1), (1, 1), ((3, 5), 1), ((3, 5), 1), (4, 1), ((4, 6), 1), ((4, 6), 1), ((0, 2, 4), 3)], 0, .5, -.3); s.mel(baixo, [(0, 3), (1, 3), (4, 3), (0, 3)], 0, .6, 0, -1); s.bat('caixa', '....o...o...', 0, 3, .3); return s.som(.24)


def v_mundo():   # seleções e mundiais: tambores e coro
    s = vin(108, 196, MAIOR); s.mel(coro, [((0, 4, 7), 1), ((0, 4, 7), .5), ((3, 5, 8), .5), ((4, 6, 9), 2), ((3, 5, 7), 1), ((4, 6, 8), 1), ((4, 7, 9), 3)], 0, .75, 0); s.mel(metal, [(None, 2), (4, .25), (5, .25), (6, .5), (8, 1), (7, .5), (8, .5), (9, 3)], 0, .5, .2); s.mel(baixo, [(0, 2), (4, 2), (3, 1), (4, 1), (0, 3)], 0, .8, 0, -1); s.bat('surdo', 'x..x..x.x..x..x.x..xx.x.x', 0, 1, .8).bat('timpano', 'x..x..x.x..x..x.', 0, 1, .4).bat('palma', '....x..x....x..x', 0, 1, .45).bat('agogo', 'x.x..x.x.x..x.x.', 0, 1, .2, .5); s.por(BAT['prato'](), 6, .5); return s.som(.3, 2)


def v_kings():   # futebol de 7: batida pesada
    s = vin(140, 146.8, MENOR); s.mel(baixo, [(0, 1.5), (0, .5), (0, 1), (-2, 1), (0, 1.5), (3, .5), (0, 3)], 0, 1, 0, -1); s.mel(onda, [(7, .5), (None, .25), (7, .25), (9, .5), (7, .5), (5, .75), (4, .75), (5, .5), (7, .25), (7, .25), (7, .5), (11, 3)], 0, .6, .1); s.bat('bumbo', 'x.....x...x.....x.....x.x', 0, 1, .9).bat('palma', '........x...............x', 0, 1, .8).bat('chocalho', 'x.x.xxx.x.x.x.xxx.xxxxxx', 0, 1, .7, .3); return s.som(.16)


def v_fem():   # futebol feminino: pop claro
    s = vin(122, 220, MAIOR); s.mel(onda, [(4, .5), (5, .5), (7, .5), (9, .5), (8, .75), (7, .75), (5, .5), (7, .5), (8, .5), (9, 3)], 0, .5, .15); s.mel(sino, [(7, .5), (9, .5), (11, 1), (10, 1), (9, 1), (8, 1), (11, 3)], 0, .5, -.3, 1); s.mel(cordas, [((0, 2, 4), 2), ((3, 5, 7), 2), ((4, 6, 8), 1), ((0, 4, 7), 3)], 0, .5, .3); s.mel(baixo, [(0, .5)] * 4 + [(3, .5)] * 4 + [(4, 1), (0, 3)], 0, .8, 0, -1); s.bat('bumbo', 'x...x...x...x...x...x', 0, 1, .6).bat('palma', '....x.......x...', 0, 1, .6).bat('chocalho', '..x...x...x...x.', 0, 1, .7, .3); return s.som(.24)


def v_nordeste():   # baião: sanfona, zabumba e triângulo
    s = vin(108, 196, MIXO); s.mel(sanfona, [(4, .25), (4, .25), (6, .5), (4, .25), (3, .25), (2, .5), (3, .25), (4, .25), (3, .25), (2, .25), (0, .5), (None, .5), (4, .5), (6, .5), (7, 3)], 0, .8, .1, 1); s.mel(sanfona, [((0, 2, 4), 2), ((-1, 1, 3), 2), ((0, 2, 4), 3)], 0, .3, -.3); s.mel(baixo, [(0, .75), (0, 1.25), (-1, .75), (-1, 1.25), (0, 3)], 0, .8); s.bat('zabumba', 'x..x....x..x....x..x', 0, 1, .9).bat('bacalhau', '......x.......x.', 0, 1, .8).bat('tri', 'xoxxxoxxxoxxxoxxx', 0, 1, .3, .5); return s.som(.16)


def v_sul():   # milonga: violão
    s = vin(110, 164.8, MENOR); s.mel(corda, [(-7, .75), (0, .25), (2, .5), (4, .5), (-7, .75), (0, .25), (2, .5), (4, .5), (-4, .5), (1.5, .5), ((0, 2, 4), 3)], 0, .7, -.2, 1); s.mel(sanfona, [(7, .75), (6.5, .25), (7, 1), (9, .75), (8, .25), (7, 1), (6.5, .5), (8, .5), (7, 3)], 0, .6, .2); s.mel(baixo, [(0, 1.5), (4, .5), (0, 1.5), (4, .5), (-3, 1), (0, 3)], 0, .7); s.bat('surdo', 'x..x..x.x..x..x.x...x', 0, 1, .5); return s.som(.2)


def v_viola():   # Centro-Oeste e Minas: viola caipira
    s = vin(116, 196, MAIOR); s.mel(viola, [((2, 4), .5), ((2, 4), .25), ((3, 5), .25), ((4, 6), .5), ((2, 4), .5), ((3, 5), .75), ((1, 3), .75), ((3, 5), .5), ((4, 6), .5), ((6, 8), .5), ((4, 7), 3)], 0, .7, .15, 1); s.mel(corda, [((0, 2, 4), .5)] * 4 + [((3, 5, 7), .5)] * 4 + [((4, 6, 8), 1), ((0, 2, 4), 3)], 0, .35, -.3); s.mel(baixo, [(0, 1), (4, 1), (3, 1), (0, 1), (4, 1), (0, 3)], 0, .8, 0, -1); s.bat('palma', '..x.x.x...x.x.x.....x', 0, 1, .4).bat('bumbo', 'x.....x.x.....x.x...x', 0, 1, .5); return s.som(.18)


def v_norte():   # carimbó: tambor, maracá e metais
    s = vin(134, 220, MAIOR); s.mel(metal, [(4, .5), (4, .25), (5, .25), (4, .5), (2, .5), (3, .5), (3, .25), (4, .25), (3, .5), (1, .5), (2, .5), (4, .5), (7, 3)], 0, .5, .1); s.mel(corda, [((0, 2, 4), .5)] * 4 + [((4, 6, 8), .5)] * 4 + [((0, 2, 4), 4)], 0, .35, -.3); s.mel(baixo, [(0, .75), (0, .75), (0, .5), (4, .75), (4, .75), (4, .5), (0, 4)], 0, .8, 0, -1); s.bat('surdo2', 'x..x..x.x..x..x.x..x..x.', 0, 1, .9).bat('surdo', '......x.......x.....x', 0, 1, .6).bat('chocalho', 'xoxxxoxxxoxxxoxxxoxxxoxx', 0, 1, .9, .4); return s.som(.18)


def v_paulista():   # Sudeste: metais com batida de rua
    s = vin(100, 185, MIXO); s.mel(metal, [((0, 4), .75), ((0, 4), .25), ((2, 6), .5), ((3, 7), 1), ((2, 6), .5), ((0, 4), 1), ((1, 5), .5), ((-1, 3), .5), ((0, 4, 7), 3)], 0, .5, .1, 1); s.mel(baixo, [(0, .75), (0, .75), (0, .5), (3, .75), (3, .75), (-1, .5), (-1, 1), (0, 3)], 0, 1, 0, -1); s.bat('bumbo', 'x..x..x.x..x..x.x...x', 0, 1, .7).bat('caixa', '....x.......x...x.xx', 0, 1, .55).bat('tam', 'x.xx.xx.x.xx.xx.', 0, 1, .3, -.4); return s.som(.16)


def v_base():   # base e amistosos: assobio leve
    s = vin(120, 261.6, MAIOR); s.mel(sino, [(4, .5), (2, .5), (4, .5), (5, .5), (7, 1), (5, .5), (4, .5), (3, .5), (4, .5), (7, 3)], 0, .8, .15); s.mel(corda, [((0, 2, 4), 1)] * 2 + [((3, 5, 7), 1)] * 2 + [((4, 6, 8), 1), ((0, 2, 4), 3)], 0, .5, -.3); s.mel(baixo, [(0, 2), (3, 2), (4, 1), (0, 3)], 0, .8, 0, -1); s.bat('palma', '....x.......x...x.x.x', 0, 1, .5).bat('chocalho', 'x.x.x.x.x.x.x.x.', 0, 1, .7, .3); return s.som(.2)


def v_taca():   # supercopas e copas nacionais da Europa: fanfarra curta
    s = vin(104, 207.7, MAIOR); s.mel(metal, [(4, .5), (4, .25), (4, .25), (7, 1), (4, .5), (7, .5), (9, 1), (8, .5), (10, .5), (9, 3)], 0, .55, .15); s.mel(metal, [((0, 2), 2), ((3, 5), 2), ((4, 6), 1), ((0, 4, 7), 3)], 0, .4, -.25); s.mel(cordas, [((0, 4), 2), ((3, 7), 2), ((4, 8), 1), ((0, 4), 3)], 0, .4, .3); s.bat('timpano', 'x.xxx...x.xxx...xxxxx', 0, 1, .5); s.por(BAT['prato'](), 5, .45); return s.som(.3, 2)


PECAS = dict(tema=tema, campeao=campeao, **{k[2:]: v for k, v in list(globals().items()) if k.startswith('v_')})
LACOS = ('tema', 'campeao')


def main():
    if len(sys.argv) > 1:
        x = PECAS[sys.argv[1]](); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', f'/tmp/{sys.argv[1]}.wav'], input=x.T.astype(np.float32).tobytes(), check=True); return
    vao, partes, mapa, t = np.zeros((2, int(.3 * SR))), [np.zeros((2, int(.2 * SR)))], {}, .2
    for k, f in PECAS.items():
        x = f(); d = x.shape[1] / SR
        if k in LACOS: q = int(.1 * SR); x = np.concatenate([x[:, -q:], x, x[:, :q]], 1); mapa[k] = (t + .1, d)
        else: mapa[k] = (t, d)
        partes += [x, vao]; t += (x.shape[1] + vao.shape[1]) / SR
    som = np.concatenate(partes, 1); destino = Path(__file__).resolve().parent.parent / 'musica.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '96k', '-reservoir', '0', '-write_xing', '0', '-id3v2_version', '0', str(destino)], input=som.T.astype(np.float32).tobytes(), check=True)
    print('const MUS = { ' + ', '.join(f'{k}: [{a:.3f}, {d:.4f}]' for k, (a, d) in mapa.items()) + ' };')
    print(f'{destino.name}: {som.shape[1] / SR:.1f} s, {destino.stat().st_size // 1024} KB', file=sys.stderr)


main()
