#!/usr/bin/env python3
"""Hace los efectos de batalla de web/efectos/ (humo de cañón, impacto, chispas de sable y polvo de caballos).

Los dibujos (humo.png, chispa.png) y los efectos se generan aquí: son propios, no copiados de otro juego.
Necesita el editor de Effekseer para Linux (https://github.com/effekseer/Effekseer/releases, probado con 1.80.8),
xvfb, libopengl0, Pillow y numpy. Uso:
    python3 herramientas/efectos/hacer.py <carpeta del editor>/Tool/bin/Effekseer
Los tiempos van en cuadros (60 por segundo) y las medidas en metros. El frente de cada efecto es +Z.
"""
import os, subprocess, sys, tempfile
import numpy as np
from PIL import Image

SALIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'web', 'efectos')


# ---------- Dibujos ----------
def humo(n=128):
    """Nube de bolitas en dos tonos, como el estilo liso del juego: luz arriba, sombra abajo."""
    y, x = np.mgrid[0:n, 0:n] / (n / 2) - 1
    azar = np.random.default_rng(7)
    alfa, luz = np.zeros((n, n)), np.zeros((n, n))
    for i in range(11):
        a = i * 2.399
        d = .46 * np.sqrt(i / 11)
        cx, cy, r = d * np.cos(a), d * np.sin(a), .34 + azar.random() * .12
        q = np.hypot(x - cx, y - cy) / r
        bola = np.clip((1 - q) * 2.4, 0, 1)
        tono = np.clip(.90 - (y - cy) / r * .16, .74, 1)
        luz = luz * (1 - bola) + tono * bola
        alfa = np.maximum(alfa, bola)
    alfa *= np.clip((1 - np.hypot(x, y)) * 4, 0, 1)
    luz = np.where(alfa > .02, np.maximum(luz, .74), .85)
    c = (luz * 255).astype(np.uint8)
    return Image.fromarray(np.dstack([c, c, c, (alfa * 255).astype(np.uint8)]))


def chispa(n=64):
    """Raya de luz: blanca al centro, se deshace en las puntas."""
    y, x = np.mgrid[0:n, 0:n] / (n / 2) - 1 + 1 / n
    ancho = .5 * np.clip(1 - np.abs(y), 0, 1) ** .7 + .02
    a = np.clip(1 - np.abs(x) / ancho, 0, 1) ** 1.3
    b = np.full((n, n), 255, np.uint8)
    return Image.fromarray(np.dstack([b, b, b, (a * 255).astype(np.uint8)]))


# ---------- Efectos ----------
def az(c, d=0):
    """Número al azar entre c-d y c+d."""
    return f'<Center>{c:g}</Center><Max>{c + d:g}</Max><Min>{c - d:g}</Min>'


def v3(x, y, z):
    return ''.join(f'<{k}>{az(*v)}</{k}>' for k, v in zip('XYZ', (x, y, z)))


def nodo(nombre, n, vida, pos, vel, ace, esc, crece, color, dibujo, mezcla, entra=0, sale=10, cada=.01, giro=True, tarde=0, sueltas=False):
    """n: cuántas (None = hasta que se detenga) · esc y crece: (x,y) para rayas o un solo par (tamaño, azar)"""
    maxg = '<Infinite>True</Infinite>' if n is None else f'<Value>{n}</Value>'
    if len(esc) == 3:   # rayas: ancho, largo y azar, sin crecer
        w, h, q = esc
        escala = f'<Type>1</Type><PVA><Scale>{v3((w, 0), (h, q), (1, 0))}</Scale><Velocity>{v3((0, 0), (crece[0], 0), (0, 0))}</Velocity></PVA>'
    else:
        escala = f'<Type>3</Type><SinglePVA><Scale>{az(*esc)}</Scale><Velocity>{az(*crece)}</Velocity></SinglePVA>'
    r, g, b, a = color
    rot = f'<RotationValues><Type>1</Type><PVA><Rotation>{v3((0, 0), (0, 0), (0, 40))}</Rotation><Velocity>{v3((0, 0), (0, 0), (0, .8))}</Velocity></PVA></RotationValues>' if giro else ''
    return f'''<Node><CommonValues><MaxGeneration>{maxg}</MaxGeneration>
<LocationEffectType>{1 if sueltas else 2}</LocationEffectType><Life>{az(*vida)}</Life>
<GenerationTime>{az(cada)}</GenerationTime><GenerationTimeOffset>{az(tarde)}</GenerationTimeOffset></CommonValues>
<LocationValues><Type>1</Type><PVA><Location>{v3(*pos)}</Location><Velocity>{v3(*vel)}</Velocity><Acceleration>{v3(*ace)}</Acceleration></PVA></LocationValues>
{rot}<ScalingValues>{escala}</ScalingValues>
<RendererCommonValues><ColorTexture>{dibujo}.png</ColorTexture><AlphaBlend>{mezcla}</AlphaBlend>
<FadeInType>{1 if entra else 0}</FadeInType><FadeIn><Frame>{entra}</Frame></FadeIn><FadeOutType>1</FadeOutType><FadeOut><Frame>{sale}</Frame></FadeOut></RendererCommonValues>
<DrawingValues><Type>2</Type><Sprite><Billboard>{3 if giro else 4}</Billboard><ColorAll>0</ColorAll>
<ColorAll_Fixed><R>{r}</R><G>{g}</G><B>{b}</B><A>{a}</A></ColorAll_Fixed></Sprite></DrawingValues>
<Name>{nombre}</Name><Children /></Node>'''


def efecto(*nodos):
    return ('<?xml version="1.0" encoding="utf-8"?><EffekseerProject><Root><Name>Root</Name><Children>' + ''.join(nodos) +
            '</Children></Root><ToolVersion>1.43</ToolVersion><Version>3</Version><StartFrame>0</StartFrame><EndFrame>150</EndFrame><IsLoop>True</IsLoop></EffekseerProject>')


O = (0, 0)
MEZCLA, SUMA = 1, 2
EFECTOS = {
    # boca del cañón: fogonazo, chorro de humo hacia adelante y nube que queda flotando
    'canon': efecto(
        nodo('chorro', 9, (52, 14), ((0, .12), (0, .12), (.5, .3)), ((0, .012), (.004, .008), (.17, .09)), (O, (.0002, 0), (-.0026, 0)), (.75, .2), (.034, .008), (236, 230, 218, 215), 'humo', MEZCLA, 3, 34),
        nodo('nube', 6, (92, 16), ((0, .3), (0, .2), (.4, .5)), ((0, .011), (.009, .005), (.02, .015)), (O, O, O), (1.1, .3), (.016, .004), (214, 208, 200, 170), 'humo', MEZCLA, 8, 60),
        nodo('fogonazo', 2, (6, 1), (O, O, (.35, .15)), (O, O, (.05, 0)), (O, O, O), (1.9, .4), (.1, 0), (255, 196, 96, 255), 'humo', SUMA, 0, 5),
        nodo('brasas', 8, (18, 6), (O, O, (.4, .1)), ((0, .07), (.03, .05), (.24, .1)), (O, (-.004, 0), O), (.09, .8, .3), (-.02,), (255, 190, 90, 255), 'chispa', SUMA, 0, 8, giro=False)),
    # donde cae la bala: tierra que salta y humo
    'impacto': efecto(
        nodo('tierra', 8, (40, 10), ((0, .5), (.3, .2), (0, .5)), ((0, .07), (.075, .035), (0, .07)), (O, (-.0021, 0), O), (.7, .2), (.026, .008), (196, 168, 122, 225), 'humo', MEZCLA, 2, 26),
        nodo('humo', 5, (66, 12), ((0, .4), (.5, .3), (0, .4)), ((0, .015), (.02, .008), (0, .015)), (O, O, O), (1.1, .3), (.022, .005), (224, 214, 196, 165), 'humo', MEZCLA, 6, 44),
        nodo('fogonazo', 1, (5, 0), (O, (.95, 0), O), (O, O, O), (O, O, O), (2.2, .2), (.12, 0), (255, 190, 96, 230), 'humo', SUMA, 0, 4)),
    # golpe de un jefe o caída fuerte: lo mismo que el impacto, sin fuego
    'tierra': efecto(
        nodo('tierra', 11, (38, 10), ((0, .9), (.2, .2), (0, .9)), ((0, .1), (.07, .035), (0, .1)), (O, (-.0021, 0), O), (.7, .25), (.028, .008), (196, 168, 122, 225), 'humo', MEZCLA, 1, 24),
        nodo('nube', 6, (56, 12), ((0, 1.1), (.4, .2), (0, 1.1)), ((0, .03), (.012, .006), (0, .03)), (O, O, O), (1, .3), (.026, .005), (216, 196, 158, 160), 'humo', MEZCLA, 5, 38)),
    # cortina de humo del cazador
    'cortina': efecto(
        nodo('cortina', 16, (120, 22), ((0, 2.4), (.7, .5), (0, 2.4)), ((0, .012), (.004, .004), (0, .012)), (O, O, O), (1.6, .4), (.013, .004), (216, 208, 232, 190), 'humo', MEZCLA, 10, 60, cada=1.2)),
    # sable contra sable: rayas de luz que saltan y caen
    'sable': efecto(
        nodo('rayas', 12, (17, 5), (O, O, O), ((0, .10), (.055, .06), (.05, .07)), (O, (-.0065, 0), O), (.09, .62, .2), (-.018,), (255, 214, 120, 255), 'chispa', SUMA, 0, 7, giro=False)),
    # cascos de caballo: sigue al caballo y las nubecitas quedan atrás
    'polvo': efecto(
        nodo('polvo', None, (38, 10), ((0, .35), (.15, .1), (0, .5)), ((0, .012), (.014, .008), (0, .012)), (O, (-.0001, 0), O), (.55, .18), (.024, .006), (206, 180, 136, 175), 'humo', MEZCLA, 4, 28, cada=3.2, sueltas=True)),
}

if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    with tempfile.TemporaryDirectory() as t:
        for d in (t, SALIDA):   # el editor necesita los dibujos al lado: si no los encuentra, los efectos salen como cuadrados
            humo().save(os.path.join(d, 'humo.png'))
            chispa().save(os.path.join(d, 'chispa.png'))
        for n, x in EFECTOS.items():
            p = os.path.join(t, n + '.efkproj')
            open(p, 'w', encoding='utf-8').write(x)
            subprocess.run(['xvfb-run', '-a', sys.argv[1], '-cui', '-in', p, '-e', os.path.join(SALIDA, n + '.efk')], check=True)
