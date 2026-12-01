"""Ubah CSV Open-Meteo (suhu per jam) menjadi data.js untuk website.
Pakai: python convert.py data_cuaca_Yogyakarta_Juni-Nov.csv"""
import csv, json, sys
from collections import defaultdict
lines = open(sys.argv[1], encoding="utf-8").read().splitlines()
meta = next(csv.DictReader([lines[0], lines[1]]))
rows = [r.split(",") for r in lines[4:] if r.strip()]
days = defaultdict(lambda: [None]*24)
for t, v in rows:
    d, h = t.split("T"); days[d][int(h[:2])] = float(v)
out = {"lat": float(meta["latitude"]), "lon": float(meta["longitude"]),
       "elev": float(meta["elevation"]), "tz": meta["timezone"], "days": days}
open("data.js", "w", encoding="utf-8").write("const DATA = " + json.dumps(out) + ";")
print("OK:", len(days), "hari")
