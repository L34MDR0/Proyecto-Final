"""
Importa el catálogo de la carpeta Productos/Catalogo_WhatsApp_Productos.

- Lee la ficha de cada producto (informacion_producto.txt o informacion.txt).
- Elige sus fotos, las redimensiona (máx. 1000 px) y las guarda como JPG en
  frontend/public/imagenes/productos/<slug>/.
- Genera backend/prisma/catalogo.json, que usa el seed para cargar la base.

Uso (desde la raíz del proyecto):
    python backend/scripts/importar_catalogo.py            # procesa todo
    python backend/scripts/importar_catalogo.py --dry-run  # solo muestra el resultado
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
ORIGEN = RAIZ / 'Productos' / 'Catalogo_WhatsApp_Productos'
DESTINO_IMG = RAIZ / 'frontend' / 'public' / 'imagenes' / 'productos'
SALIDAS_JSON = [
    RAIZ / 'backend' / 'prisma' / 'catalogo.json',       # lo usa el seed
    RAIZ / 'frontend' / 'src' / 'data' / 'catalogo.json',  # modo demostración del frontend
]

# Categorías del sitio (slug, nombre), en el orden en que se muestran.
CATEGORIAS = [
    ('generadores', 'Generadores'),
    ('motores', 'Motores estacionarios'),
    ('bombas', 'Bombas y compresores'),
    ('soldadoras', 'Soldadoras'),
    ('motosierras', 'Motosierras'),
    ('herramientas', 'Herramientas'),
    ('repuestos', 'Repuestos y accesorios'),
]

# Productos que aparecen en "Productos destacados" de la página de inicio.
DESTACADOS = {'LT5000I', 'RX-20', 'MIG-135', 'BONHOEFFER-34HP'}

# Producto cuya foto representa a la categoría (si no se indica, se usa un destacado o el primero).
IMAGEN_CATEGORIA = {'herramientas': 'TOTAL-SIERRA-CIRCULAR-EL', 'repuestos': 'ACEITE-2T-SINTETICO-BONH'}
EXT = {'.png', '.jpg', '.jpeg', '.webp'}
MAX_LADO = 1000

# Productos que ya existían en la base con otro SKU (se actualizan en vez de duplicarse).
ALIAS_SKU = {'585': 'MOT-585'}

NO_VALIDO =re.compile(r'no visible|por confirmar|no indicad|no identific|colocar', re.I)

# Orden de categorías: la primera regla que coincide gana.
REGLAS_CATEGORIA = [
    ('motosierras', r'motosierra'),
    ('soldadoras', r'soldadora|caim[aá]n|pinza'),
    ('generadores', r'generador'),
    ('bombas', r'bomba|compresor|fumigador'),
    ('motores', r'\bmotor\b|eje horizontal|estacionario'),
    ('repuestos', r'aceite|cuchilla|puntas abrasivas|cepillo circular|repuesto|filtro'),
    ('herramientas', r'.'),
]


def slugify(texto):
    texto = unicodedata.normalize('NFKD', texto).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', texto.lower()).strip('-')


def leer_ficha(carpeta):
    archivo = carpeta / 'informacion_producto.txt'
    if not archivo.exists():
        archivo = carpeta / 'informacion.txt'
    if not archivo.exists():
        return None
    secciones, actual = {}, None
    for linea in archivo.read_text(encoding='utf-8-sig').splitlines():
        m = re.match(r'^([A-ZÁÉÍÓÚÑ ()/]+):\s*$', linea.strip())
        if m:
            actual = m.group(1).strip()
            secciones[actual] = []
        elif actual:
            secciones[actual].append(linea.rstrip())
    return {k: '\n'.join(v).strip() for k, v in secciones.items()}


def valor(ficha, *claves):
    for c in claves:
        v = ficha.get(c, '').strip()
        if v and not NO_VALIDO.search(v):
            return v
    return ''


def lista(texto):
    items = []
    for linea in texto.splitlines():
        linea = re.sub(r'^[•\-*\s]+', '', linea).strip().rstrip('.')
        if linea:
            items.append(linea)
    return items


def prioridad(ruta, carpeta):
    nombre = ruta.relative_to(carpeta).as_posix().lower()
    if 'ficha_grafica' in nombre:
        return 9
    if nombre.startswith('imagenes_editadas/') or 'foto_editada' in nombre:
        return 0
    if nombre.startswith('imagen'):  # imagen_01.png o Imagen_01/imagen.png
        return 1
    return 5  # originales


def elegir_imagenes(carpeta):
    todas = [p for p in carpeta.rglob('*') if p.is_file() and p.suffix.lower() in EXT]
    hay_editadas_dir = (carpeta / 'imagenes_editadas').is_dir()
    if hay_editadas_dir:
        # Las editadas son la versión de catálogo de las originales: se usan solo ellas.
        todas = [p for p in todas if 'imagenes_editadas' in p.parts]
    editadas = [p for p in todas if prioridad(p, carpeta) == 0]
    # Si una original repite el ángulo de una editada (p. ej. "frontal"), se omite.
    angulos = {a for p in editadas for a in re.findall(r'frontal|posterior|lateral|superior', p.stem.lower())}
    resultado = []
    for p in sorted(todas, key=lambda p: (prioridad(p, carpeta), p.as_posix().lower())):
        if prioridad(p, carpeta) == 5 and any(a in p.stem.lower() for a in angulos):
            continue
        resultado.append(p)
    return resultado


def categoria_de(nombre, carpeta):
    texto = f'{nombre} {carpeta.name.replace("_", " ")}'.lower()
    for slug, patron in REGLAS_CATEGORIA:
        if re.search(patron, texto):
            return slug
    return 'herramientas'


def convertir(origen, destino):
    from PIL import Image, ImageOps
    with Image.open(origen) as im:
        im = ImageOps.exif_transpose(im)
        if im.mode in ('RGBA', 'LA', 'P'):
            im = im.convert('RGBA')
            fondo = Image.new('RGB', im.size, (255, 255, 255))
            fondo.paste(im, mask=im.split()[-1])
            im = fondo
        else:
            im = im.convert('RGB')
        im.thumbnail((MAX_LADO, MAX_LADO), Image.LANCZOS)
        destino.parent.mkdir(parents=True, exist_ok=True)
        im.save(destino, 'JPEG', quality=82, optimize=True, progressive=True)


def main():
    dry = '--dry-run' in sys.argv
    productos, skus = [], set()
    for carpeta in sorted(p for p in ORIGEN.iterdir() if p.is_dir()):
        ficha = leer_ficha(carpeta)
        if not ficha:
            print(f'!! sin ficha: {carpeta.name}')
            continue
        nombre = valor(ficha, 'NOMBRE DEL PRODUCTO', 'NOMBRE')
        marca = valor(ficha, 'MARCA') or nombre.split()[0]
        modelo = valor(ficha, 'MODELO')
        codigo = valor(ficha, 'CÓDIGO', 'CÓDIGO DEL ARTÍCULO')
        if not marca or marca == nombre.split()[0]:
            m = re.search(r'Marca:\s*(.+)', ficha.get('DETALLES', ''))
            marca = m.group(1).strip() if m else marca
        if not modelo:
            m = re.search(r'Modelo:\s*(.+)', ficha.get('DETALLES', ''))
            modelo = m.group(1).strip() if m else ''

        slug = slugify(re.sub(r'^\d+_', '', carpeta.name))
        sku = (codigo if codigo and len(codigo) <= 24 and ' ' not in codigo else slug[:24]).upper()
        sku = ALIAS_SKU.get(sku, sku)
        base, n = sku, 2
        while sku in skus:
            sku = f'{base}-{n}'
            n += 1
        skus.add(sku)

        caracteristicas = lista(ficha.get('CARACTERÍSTICAS') or ficha.get('DETALLES', ''))
        caracteristicas = [c for c in caracteristicas if not re.match(r'(Marca|Modelo):', c)]
        ideal = valor(ficha, 'IDEAL PARA')
        descripcion = valor(ficha, 'DESCRIPCIÓN')
        if ideal:
            descripcion = f'{descripcion}\n\nIdeal para: {ideal}'

        urls = []
        for i, img in enumerate(elegir_imagenes(carpeta), start=1):
            destino = DESTINO_IMG / slug / f'{i}.jpg'
            ya_hecha = destino.exists() and destino.stat().st_mtime >= img.stat().st_mtime
            if not dry and not ya_hecha:
                convertir(img, destino)
            urls.append(f'/imagenes/productos/{slug}/{i}.jpg')

        productos.append({
            'sku': sku,
            'nombre': nombre[:150],
            'marca': (marca or 'Genérico')[:80],
            'modelo': modelo[:80] or None,
            'categoria': categoria_de(nombre, carpeta),
            'descripcion': descripcion,
            'caracteristicas': caracteristicas,
            'imagenUrl': urls[0] if urls else None,
            'imagenes': urls,
            'destacado': sku in DESTACADOS,
            'carpeta': carpeta.name,
        })
        print(f'{productos[-1]["categoria"]:<12} {sku:<26} {len(urls)} img  {nombre}')

    # La imagen de cada categoría es la foto principal de un producto representativo:
    # el indicado en IMAGEN_CATEGORIA, si no un destacado, si no el primero con foto.
    categorias = []
    for slug, nombre in CATEGORIAS:
        candidatos = sorted(
            (p for p in productos if p['categoria'] == slug and p['imagenUrl']),
            key=lambda p: (p['sku'] != IMAGEN_CATEGORIA.get(slug), not p['destacado']),
        )
        con_foto = [p['imagenUrl'] for p in candidatos]
        categorias.append({'slug': slug, 'nombre': nombre, 'imagenUrl': con_foto[0] if con_foto else None})

    if not dry:
        datos = json.dumps({'categorias': categorias, 'productos': productos}, ensure_ascii=False, indent=2)
        for salida in SALIDAS_JSON:
            salida.write_text(datos + '\n', encoding='utf-8')
            print(f'-> {salida}')
        print(f'{len(productos)} productos, {len(categorias)} categorías')


if __name__ == '__main__':
    main()
