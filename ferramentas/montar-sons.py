#!/usr/bin/env python3
"""Junta os sons das partidas em um arquivo só (sons.mp3) e imprime a tabela SOMS do sons.js.

Uso: python3 ferramentas/montar-sons.py <pasta com os .mp3 ou .wav>     (precisa de ffmpeg e numpy)

A pasta tem um arquivo por som, com os nomes de RECEITA abaixo. Para trocar um som, troque o arquivo na pasta,
rode de novo e cole a linha SOMS no sons.js. Os sons de fundo (laço) têm de emendar o fim com o começo.
"""
import subprocess, sys
from pathlib import Path
import numpy as np

SR = 44100
# nome: (laço?, corte inicial, duração, volume médio em dB, nivelar as subidas e descidas)
RECEITA = {
    'fundo':   (True, 0, 15, -24, .8), 'canto': (True, 0, 20, -21, .3), 'cantoeu': (True, 0, 16, -21, .3), 'pequena': (True, 0, 14, -25, .5),
    'gol':     (False, 0, 8, -17, 0), 'lamento': (False, 0, 3.4, -20, 0), 'quase': (False, .5, 3.2, -19, 0), 'vaia': (False, .1, 4.8, -20, 0),
    'aplauso': (False, .1, 5.6, -21, 0), 'ataque': (False, 1.2, 3.7, -20, 0), 'apito': (False, 0, .75, -17, 0), 'fim': (False, 0, 3, -17, 0),
    'chute':   (False, 0, .35, -20, 0), 'trave': (False, .17, 1.1, -21, 0), 'defesa': (False, .22, .4, -19, 0), 'rede': (False, 0, .8, -23, 0),
}
FOLGA, VAO = .08, .15   # laço: repete um pouco antes e depois da emenda; VAO: silêncio entre os sons


def ler(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).astype(np.float64)


def volume(x, laco):   # volume de cada trecho de 1 s, suavizado (em volta, quando é laço)
    n = SR
    y = np.concatenate([x[-n:], x, x[:n]]) if laco else np.pad(x, n, mode='reflect')
    c = np.concatenate([[0], np.cumsum(y * y)])
    return np.sqrt((c[n + n // 2:n + n // 2 + len(x)] - c[n // 2:n // 2 + len(x)]) / n) + 1e-6


def main():
    pasta, partes, mapa, t = Path(sys.argv[1]), [], {}, 0
    for nome, (laco, ini, dur, db, niv) in RECEITA.items():
        arq = next(p for p in (pasta / f'{nome}.mp3', pasta / f'{nome}.wav') if p.exists())
        x = ler(arq)[int(ini * SR):int((ini + dur) * SR)]
        if laco and len(x) < dur * SR:
            sys.exit(f'{nome}: precisa ter {dur} s inteiros para emendar')
        if niv:
            v = volume(x, laco)
            x = x * (v.mean() / v) ** niv
        x = x * 10 ** (db / 20) / np.sqrt((x ** 2).mean())
        pico = np.abs(x).max()
        if pico > .95:   # arredonda só o que passa do limite, sem baixar o som inteiro
            x = np.where(np.abs(x) > .7, np.sign(x) * (.7 + .25 * np.tanh((np.abs(x) - .7) / .25)), x)
        if laco:
            f = int(FOLGA * SR)
            x, dentro = np.concatenate([x[-f:], x, x[:f]]), FOLGA
        else:
            a, z = int(.003 * SR), min(int(.25 * SR), len(x) // 3)
            x[:a] *= np.linspace(0, 1, a)
            x[-z:] *= np.linspace(1, 0, z) ** 1.5
            dentro = 0
        mapa[nome] = (round(t + dentro, 3), dur if laco else round(len(x) / SR, 3))
        partes += [x, np.zeros(int(VAO * SR))]
        t += (len(partes[-2]) + len(partes[-1])) / SR
    som = np.concatenate(partes).astype(np.float32)
    destino = Path(__file__).resolve().parent.parent / 'sons.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '64k', str(destino)], input=som.tobytes(), check=True)
    print('const SOMS = { ' + ', '.join(f'{k}: [{a:g}, {d:g}]' for k, (a, d) in mapa.items()) + ' };')
    print(f'{destino.name}: {len(som) / SR:.1f} s, {destino.stat().st_size // 1024} KB', file=sys.stderr)


main()
