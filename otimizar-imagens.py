"""
Projeto : 3B Burguers · REDESIGNER PPM
Uso     : python otimizar-imagens.py  (coloque as fotos originais na pasta "originais")
Função  : converte JPG/PNG/WEBP para .webp em alta qualidade, sem ampliar a imagem.
Requer  : pip install pillow
"""
from pathlib import Path
from PIL import Image, ImageOps

ENTRADA = Path('originais')   # fotos originais (maior resolução possível)
SAIDA = Path('saida')         # arquivos prontos para a raiz do site
LARGURA_MAX = 1400            # cards ocupam ~400px; 1400 cobre telas retina com folga
QUALIDADE = 92                # 90 a 95 mantém nitidez; abaixo de 85 começa a embaçar

SAIDA.mkdir(exist_ok=True)
for arq in sorted(ENTRADA.iterdir()):
    if arq.suffix.lower() not in {'.jpg', '.jpeg', '.png', '.webp'}:
        continue
    img = ImageOps.exif_transpose(Image.open(arq))           # respeita a rotação do celular
    img = img.convert('RGBA' if img.mode in ('RGBA', 'LA', 'P') else 'RGB')
    if img.width > LARGURA_MAX:                              # só reduz, nunca amplia
        img.thumbnail((LARGURA_MAX, LARGURA_MAX), Image.LANCZOS)
    destino = SAIDA / (arq.stem + '.webp')
    img.save(destino, 'WEBP', quality=QUALIDADE, method=6)
    print(f'{arq.name} -> {destino.name} ({img.width}x{img.height})')
