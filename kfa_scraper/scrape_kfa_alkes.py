"""
Scraper KFA Alat Kesehatan (SATUSEHAT Kemkes)
https://satusehat.kemkes.go.id/kfa-browser/alkes/

Mengambil SEMUA field dari:
  - Produk Cangkang / Template (Virtual)  -> /api/product-template/detail-template
  - Produk Varian (Aktual)                -> /api/product-template/variant-list
                                             + /api/product-variant/detail-variant

Nama kolom memakai format "Section (Kolom)" sesuai label di website.
Field baru yang belum dikenal tetap diambil (memakai nama aslinya), jadi tidak ada yang hilang.

Cara pakai:
  python scrape_kfa_alkes.py --sample            # contoh 1 template + semua variannya -> contoh_alkes.xlsx
  python scrape_kfa_alkes.py --sample 32011310   # contoh untuk kode template tertentu
  python scrape_kfa_alkes.py                     # SEMUA template + varian -> output_alkes/*.csv
"""
import argparse
import html
import json
import re
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pandas as pd
import requests

BASE = "https://satusehat.kemkes.go.id/kfa-browser/alkes/api"
HEADERS = {"Content-Type": "application/json", "Accept": "application/json",
           "User-Agent": "Mozilla/5.0 (KFA alkes scraper)"}
OUT = Path("output_alkes")
WORKERS = 6

# ---- label sesuai website ----
SECTION = {
    # template
    "category": "Kategori Alkes", "sub_category": "Sub Kategori Alkes",
    "type": "Jenis Alkes", "sub_type": "Sub Jenis Alkes",
    # varian
    "kategori": "Kategori Alkes", "subKategori": "Sub Kategori Alkes",
    "jenis": "Jenis Alkes", "subJenis": "Sub Jenis Alkes",
    "klasifikasiIzin": "Klasifikasi Izin Alkes", "farmalkesType": "Jenis Farmalkes",
    "productTemplate": "Produk Cangkang", "registrarCountry": "Negara Register",
    "manufacturerCountry": "Negara Manufacturer", "identifierReference": "Referensi Identifier",
    "price": "Harga", "component": "Komponen", "healthProgram": "Program Kesehatan",
}
LABEL = {
    "kfaCode": "Kode KFA", "name": "Nama", "displayName": "Nama produk varian",
    "discontinued": "Discontinued", "namaDagang": "Nama dagang",
    "descFarmalkes": "Deskripsi produk", "variantDescFarmalkes": "Deskripsi produk",
    "medDevKelasRisiko": "Kelas risiko alkes", "bmhp": "BMHP", "synonyms": "Sinonim nama alat",
    "uomPoName": "Satuan logistik terkecil", "stokWajibYankes": "Stok wajib yankes",
    "code": "Kode", "kelasResiko": "Kelas risiko", "kelas_resiko": "Kelas risiko",
    "sinonim": "Sinonim", "kelompok": "Kelompok", "level": "Level", "type": "Tipe",
    "group": "Grup", "state": "Status",
    "tayangLkpp": "Tayang LKPP", "kodeLkpp": "Kode LKPP", "dapatDibeliLkpp": "Dapat dibeli LKPP",
    "nie": "Nomor ijin edar", "produksiBuatan": "Produksi buatan",
    "registrar": "Pemilik NIE", "manufacturer": "Nama pabrik",
    "scoreBmp": "Skor BMP", "scoreTkdn": "Skor TKDN", "scoreTkdnBmp": "Skor TKDN BMP",
    "url": "Link", "use": "Use", "startDate": "Berlaku mulai", "endDate": "Berlaku sampai",
    "sourceCode": "Kode sumber", "sourceName": "Sumber",
}
KEMANDIRIAN = {"scoreBmp", "scoreTkdn", "scoreTkdnBmp"}


def post(path, body, retries=5):
    for i in range(retries):
        try:
            r = requests.post(BASE + path, json=body, headers=HEADERS, timeout=60)
            if r.status_code == 404:
                return None
            r.raise_for_status()
            return r.json()
        except Exception:
            if i == retries - 1:
                raise
            time.sleep(2 * (i + 1))


def clean(v):
    if isinstance(v, bool):
        return "Ya" if v else "Tidak"
    if v is None:
        return ""
    if isinstance(v, str) and "<" in v and ">" in v:
        v = re.sub(r"<br\s*/?>|</p>|</li>", "\n", v, flags=re.I)
        v = re.sub(r"<[^>]+>", "", v)
        v = html.unescape(v)
    if isinstance(v, str):
        v = re.sub(r"[ \t]+", " ", v).strip()
    return str(v)   # semua teks: kode tidak berubah jadi 1382165.0 / notasi ilmiah


def flatten(obj, section, out):
    """dict -> kolom 'Section (Label)'; list of dict -> tiap field digabung '; ' (urutan sejajar)."""
    for k, v in obj.items():
        lab = LABEL.get(k, k)
        if isinstance(v, dict):
            flatten(v, SECTION.get(k, lab), out)
        elif isinstance(v, list):
            sec = SECTION.get(k, lab)
            if v and all(isinstance(x, dict) for x in v):
                keys = list(dict.fromkeys(kk for x in v for kk in x))
                for kk in keys:
                    out[f"{sec} ({LABEL.get(kk, kk)})"] = "; ".join(str(clean(x.get(kk))) for x in v)
            else:
                out[f"{section} ({lab})"] = "; ".join(str(clean(x)) for x in v)
        else:
            sec = "Kemandirian" if k in KEMANDIRIAN else section
            out[f"{sec} ({lab})"] = clean(v)
    return out


def template_row(code, list_info=None):
    d = post("/product-template/detail-template", {"kfa_template_code": code})
    if not d:
        return None
    row = flatten(d, "Info Produk", {})
    row = {k.replace("Info Produk (Kode KFA)", "Info Produk (Kode KFA (PV))")
            .replace("Info Produk (Nama)", "Info Produk (Nama produk cangkang)"): v for k, v in row.items()}
    if list_info:
        row["Info Produk (Jumlah produk aktual)"] = list_info.get("productVariantCount")
        row["Info Produk (Produksi buatan)"] = "; ".join(
            f"{m.get('type')}: {m.get('total')}" for m in list_info.get("madeOrigins") or [])
    return row


def variant_row(code):
    d = post("/product-variant/detail-variant", {"kfa_variant_code": code})
    if not d:
        return None
    row = {}
    pi = dict(d.get("productInfo") or {})
    nama_dagang = pi.pop("namaDagang", None)
    flatten(pi, "Info Produk", row)
    row = {k.replace("Info Produk (Kode KFA)", "Info Produk (Kode KFA (PA))"): v for k, v in row.items()}
    row["Info Dagang (Nama dagang)"] = clean(nama_dagang)
    flatten(d.get("registrationInfo") or {}, "Informasi Registrasi", row)
    rest = {k: v for k, v in d.items() if k not in ("productInfo", "registrationInfo")}
    flatten(rest, "Lainnya", row)
    return row


def variant_codes(template_code):
    codes, page = [], 1
    while True:
        r = post("/product-template/variant-list",
                 {"page": page, "size": 100, "kfa_template_code": template_code}) or {}
        codes += [x["productInfo"]["kfaCode"] for x in r.get("data", [])]
        if page >= (r.get("meta") or {}).get("totalPage", 1):
            return codes
        page += 1


def all_templates():
    items, page = [], 1
    while True:
        r = post("/product-template/search-template",
                 {"page": page, "size": 100, "search": "", "made_origin": "", "bmhp": "",
                  "registrar": "", "manufacturer": ""})
        items += r["data"]
        total = r["meta"]["totalPage"]
        print(f"  daftar template halaman {page}/{total}", end="\r")
        if page >= total:
            print()
            return items
        page += 1


def sample(code):
    info = None
    if not code:   # ambil template pertama yang punya varian
        r = post("/product-template/search-template",
                 {"page": 1, "size": 20, "search": "", "made_origin": "", "bmhp": "",
                  "registrar": "", "manufacturer": ""})
        info = next(x for x in r["data"] if x.get("productVariantCount"))
        code = info["kfaCode"]
    vs = [variant_row(c) for c in variant_codes(code)]
    if info is None:   # hitung dari data varian (sama dengan yang tampil di website)
        from collections import Counter
        cnt = Counter(v.get("Informasi Registrasi (Produksi buatan)") for v in vs if v)
        info = {"productVariantCount": len([v for v in vs if v]),
                "madeOrigins": [{"type": k, "total": n} for k, n in cnt.items()]}
    t = template_row(code, info)
    tdf = pd.DataFrame([t])
    vdf = pd.DataFrame([v for v in vs if v])
    out = Path(f"contoh_alkes_{code}.xlsx")
    with pd.ExcelWriter(out) as w:
        tdf.to_excel(w, sheet_name="Produk Cangkang (Template)", index=False)
        vdf.to_excel(w, sheet_name="Produk Varian", index=False)
    print(f"✅ {out}: 1 template ({tdf.shape[1]} kolom), {len(vdf)} varian ({vdf.shape[1]} kolom)")


def cached_map(fn, keys, cache_file, label):
    """Jalankan fn untuk tiap key, simpan ke jsonl (bisa di-resume)."""
    done = {}
    if cache_file.exists():
        for line in cache_file.read_text(encoding="utf-8").splitlines():
            j = json.loads(line)
            done[j["k"]] = j["v"]
    todo = [k for k in keys if k not in done]
    print(f"{label}: {len(done)} sudah ada, {len(todo)} diambil")
    with cache_file.open("a", encoding="utf-8") as f, ThreadPoolExecutor(WORKERS) as ex:
        for i, (k, v) in enumerate(zip(todo, ex.map(fn, todo)), 1):
            done[k] = v
            f.write(json.dumps({"k": k, "v": v}, ensure_ascii=False) + "\n")
            if i % 200 == 0:
                print(f"  {label}: {i}/{len(todo)}")
    return done


def full():
    OUT.mkdir(exist_ok=True)
    tmpl = all_templates()
    info = {t["kfaCode"]: t for t in tmpl}
    trows = cached_map(lambda c: template_row(c, info[c]), list(info), OUT / "cache_template.jsonl", "Template")
    vmap = cached_map(variant_codes, list(info), OUT / "cache_variant_list.jsonl", "Daftar varian")
    vcodes = list(dict.fromkeys(c for cs in vmap.values() for c in (cs or [])))
    vrows = cached_map(variant_row, vcodes, OUT / "cache_variant.jsonl", "Varian")
    tdf = pd.DataFrame([r for r in trows.values() if r])
    vdf = pd.DataFrame([r for r in vrows.values() if r])
    tdf.to_csv(OUT / "kfa_alkes_template.csv", index=False, encoding="utf-8-sig")
    vdf.to_csv(OUT / "kfa_alkes_varian.csv", index=False, encoding="utf-8-sig")
    print(f"🏁 Template: {len(tdf)} baris x {tdf.shape[1]} kolom | Varian: {len(vdf)} baris x {vdf.shape[1]} kolom")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--sample", nargs="?", const="", default=None, help="contoh 1 template (opsional kode)")
    a = ap.parse_args()
    if a.sample is not None:
        sample(a.sample)
    else:
        full()
