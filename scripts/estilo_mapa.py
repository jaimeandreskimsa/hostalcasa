"""Arma el estilo del mapa del sitio a partir de Positron (OpenFreeMap):
sin comercios ni puntos de interés, en los tonos café del hostal."""
import json, sys
src, dst = sys.argv[1], sys.argv[2]
s = json.load(open(src))

QUITAR = ('shield', 'airport', 'aeroway', 'tunnel', 'railway', 'ice', 'glacier')
COLOR = {
    'background': {'background-color': '#f4ecdf'},
    'park': {'fill-color': '#dfe3c6'},
    'water': {'fill-color': '#b7cfd2'},
    'landuse_residential': {'fill-color': '#f0e6d6'},
    'landcover_wood': {'fill-color': '#d5ddbd'},
    'waterway': {'line-color': '#b7cfd2'},
    'building': {'fill-color': '#e7d8c1', 'fill-outline-color': '#d5c0a2'},
    'road_area_pier': {'fill-color': '#f4ecdf'},
    'road_pier': {'line-color': '#f4ecdf'},
    'highway_path': {'line-color': '#e6d7c1'},
    'highway_minor': {'line-color': '#fffaf2', 'line-opacity': 1},
    'highway_major_casing': {'line-color': '#d9c3a4'},
    'highway_major_inner': {'line-color': '#ffffff'},
    'highway_major_subtle': {'line-color': 'rgba(217,195,164,0.7)'},
    'highway_motorway_casing': {'line-color': '#d9c3a4'},
    'highway_motorway_bridge_casing': {'line-color': '#d9c3a4'},
    'highway_motorway_subtle': {'line-color': 'rgba(217,195,164,0.6)'},
    'boundary_3': {'line-color': '#c9b59a'},
    'boundary_2': {'line-color': '#c9b59a'},
    'boundary_disputed': {'line-color': '#c9b59a'},
}
capas = []
for l in s['layers']:
    if any(q in l['id'] for q in QUITAR):
        continue
    l.setdefault('paint', {}).update(COLOR.get(l['id'], {}))
    if l['type'] == 'symbol':
        lay = l.setdefault('layout', {})
        lay['text-field'] = ['get', 'name']          # nombre local, no la versión en inglés
        lay.pop('icon-image', None); lay.pop('icon-size', None)
        lay.pop('icon-allow-overlap', None); lay.pop('icon-optional', None)
        p = l['paint']
        if 'water' in l['id']:
            p.update({'text-color': '#5d8088', 'text-halo-color': 'rgba(244,236,223,0.8)'})
        elif l['id'].startswith('highway-name'):
            p.update({'text-color': '#7a5a44', 'text-halo-color': '#fbf6ee', 'text-halo-width': 1.4})
            lay['text-size'] = ['interpolate', ['linear'], ['zoom'], 13, 11, 16, 13, 19, 15]
        else:
            p.update({'text-color': '#3b241a', 'text-halo-color': '#fbf6ee', 'text-halo-width': 1.2})
    capas.append(l)

out = {
    'version': 8,
    'name': 'Casa Arrayan',
    'sources': {'openmaptiles': s['sources']['openmaptiles']},
    'glyphs': s['glyphs'],
    'layers': capas,
}
json.dump(out, open(dst, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(capas), 'capas;', [l['id'] for l in capas])
