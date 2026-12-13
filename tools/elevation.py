"""Crop SRTM3 N24E121/N25E121 to the Taipei basin.
Run from repository root, passing the two GeoTIFF paths (south, north).
Data: https://huggingface.co/datasets/allenai/srtm-global-void-filled
"""
from PIL import Image
import sys, json

south,north=map(Image.open,sys.argv[1:3])
# West 121.40°, north 25.25°, south 24.92°, east 121.70°.
grid=[]
for row in range(900,1297):
    tile=north if row<=1200 else south
    y=row if row<=1200 else row-1200
    grid.append([max(0,tile.getpixel((x,y))) for x in range(480,841)])
with open('src/assets/basin.json','w') as f:
    json.dump(grid,f,separators=(',',':'))
