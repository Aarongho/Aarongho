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
WORKERS = 8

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


def flatten_variant(d):
    """Satu varian (dari variant-list atau detail-variant) -> 1 baris kolom 'Section (Kolom)'."""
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


def variant_row(code):
    d = post("/product-variant/detail-variant", {"kfa_variant_code": code})
    return flatten_variant(d) if d else None


PAGE_MAX = 3000   # ukuran halaman terbesar yang masih dilayani server


def variant_codes_search(template_code):
    """Kode semua varian 1 template lewat search-variant (paging-nya stabil, tidak dobel)."""
    codes, page = [], 1
    while True:
        r = post("/product-variant/search-variant",
                 {"page": page, "size": PAGE_MAX, "search": "", "kfa_code": template_code,
                  "made_origin": "", "bmhp": "", "registrar": "", "manufacturer": ""}) or {}
        codes += [x["kfaCode"] for x in r.get("data") or []]
        if page >= (r.get("meta") or {}).get("totalPage", 1):
            return list(dict.fromkeys(codes))
        page += 1


def variant_rows_of_template(template_code):
    """Semua varian 1 template.
    variant-list dengan halaman kecil itu TIDAK stabil (varian dobel & terlewat), jadi:
    - <= 3000 varian: 1 halaman variant-list berisi semuanya;
    - lebih banyak / ada yang kurang: daftar kode dari search-variant + detail-variant untuk sisanya."""
    r = post("/product-template/variant-list",
             {"page": 1, "size": PAGE_MAX, "kfa_template_code": template_code}) or {}
    rows = {}
    for x in r.get("data") or []:
        row = flatten_variant(x)
        rows.setdefault(row.get("Info Produk (Kode KFA (PA))"), row)
    total = (r.get("meta") or {}).get("total", len(rows))
    if len(rows) < total:
        missing = [c for c in variant_codes_search(template_code) if c not in rows]
        print(f"  template {template_code}: {total} varian, {len(missing)} diambil via detail")
        with ThreadPoolExecutor(WORKERS) as ex:   # paralel, supaya template besar tidak menahan antrean
            for c, row in zip(missing, ex.map(variant_row, missing)):
                rows[c] = row
    return [v for v in rows.values() if v]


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
    tdf = add_variant_names(pd.DataFrame([t]), [v for v in vs if v])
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


LEVELS = [("category_code", "Kategori"), ("sub_category_code", "Sub Kategori"),
          ("type_code", "Jenis"), ("sub_type_code", "Sub Jenis"), (None, "Produk Cangkang")]


def tree_children(option, codes):
    body = {"search": "", "option": option, "category_code": "", "sub_category_code": "",
            "type_code": "", "sub_type_code": ""}
    for (field, _), c in zip(LEVELS, codes):
        body[field] = c
    return post("/filter/category-search", body) or []


def category_paths(option):
    """Semua jalur Kategori > Sub Kategori > Jenis > Sub Jenis > Template untuk option template/variant."""
    paths, frontier = [], [[]]
    with ThreadPoolExecutor(WORKERS) as ex:
        for depth in range(5):
            res = list(ex.map(lambda p: tree_children(option, [n["key"] for n in p]), frontier))
            nxt = []
            for p, kids in zip(frontier, res):
                if not kids and p:
                    paths.append(p)
                for k in kids:
                    nxt.append(p + [k])
            print(f"  kategori ({option}) level {depth + 1}: {len(nxt)} node")
            frontier = nxt
    return paths + frontier


def category_table():
    """Tabel pohon kategori: 1 baris per template, dengan jumlah template & varian di tiap level."""
    tpaths = category_paths("template")
    vpaths = category_paths("variant")
    vtotal = {}
    for p in vpaths:
        for i in range(len(p)):
            vtotal[tuple(n["key"] for n in p[:i + 1])] = p[i]["total"]
    rows = []
    for p in tpaths:
        r = {}
        for i, n in enumerate(p):
            sec = LEVELS[i][1]
            key = tuple(x["key"] for x in p[:i + 1])
            r[f"{sec} ({'Kode KFA (PV)' if i == 4 else 'Kode'})"] = n["key"]
            r[f"{sec} (Nama)"] = n["label"]
            if i < 4:
                r[f"{sec} (Jumlah produk cangkang)"] = n["total"]
            r[f"{sec} (Jumlah produk varian)"] = vtotal.get(key)
        rows.append(r)
    df = pd.DataFrame(rows)
    df.to_csv(OUT / "kfa_alkes_kategori.csv", index=False, encoding="utf-8-sig")
    print(f"🌳 Kategori: {len(df)} jalur -> {OUT / 'kfa_alkes_kategori.csv'}")


def read_jsonl(path):
    if path.exists():
        with path.open(encoding="utf-8") as f:
            for line in f:
                yield json.loads(line)


def write_csv(rows_iter, columns, path):
    """Tulis CSV bertahap (hemat memori) dengan urutan kolom tetap."""
    first = True
    buf = []
    for r in rows_iter:
        buf.append(r)
        if len(buf) >= 20000:
            pd.DataFrame(buf, columns=columns).to_csv(path, mode="w" if first else "a", header=first,
                                                     index=False, encoding="utf-8-sig" if first else "utf-8")
            first, buf = False, []
    if buf or first:
        pd.DataFrame(buf, columns=columns).to_csv(path, mode="w" if first else "a", header=first,
                                                 index=False, encoding="utf-8-sig" if first else "utf-8")


def variant_rows_all(detail):
    """Baris varian dari variant-list, ditimpa data detail-variant kalau sudah diambil."""
    for j in read_jsonl(OUT / "cache_variant_list.jsonl"):
        for r in j["v"] or []:
            code = r.get("Info Produk (Kode KFA (PA))")
            if code in detail and detail[code]:
                r = {**r, **detail[code]}
            yield r


def add_variant_names(tdf, variant_rows):
    """Template: daftar nama & kode semua variannya, dipisah " | " (urutan sama)."""
    names, codes = {}, {}
    for r in variant_rows:
        t = r.get("Produk Cangkang (Kode KFA)")
        names.setdefault(t, []).append(r.get("Info Produk (Nama produk varian)") or "")
        codes.setdefault(t, []).append(r.get("Info Produk (Kode KFA (PA))") or "")
    key = tdf["Info Produk (Kode KFA (PV))"]
    tdf["Produk Varian (Nama produk varian)"] = key.map(lambda k: " | ".join(names.get(k, [])))
    tdf["Produk Varian (Kode KFA (PA))"] = key.map(lambda k: " | ".join(codes.get(k, [])))
    return tdf


def export(with_detail=False):
    tdf = pd.DataFrame([j["v"] for j in read_jsonl(OUT / "cache_template.jsonl") if j["v"]])
    tdf = add_variant_names(tdf, (r for j in read_jsonl(OUT / "cache_variant_list.jsonl") for r in (j["v"] or [])))
    tdf.to_csv(OUT / "kfa_alkes_template.csv", index=False, encoding="utf-8-sig")
    detail = {j["k"]: j["v"] for j in read_jsonl(OUT / "cache_variant_detail.jsonl")} if with_detail else {}
    cols = {}
    for r in variant_rows_all(detail):
        for c in r:
            cols.setdefault(c, None)
    write_csv(variant_rows_all(detail), list(cols), OUT / "kfa_alkes_varian.csv")
    n = sum(len(j["v"] or []) for j in read_jsonl(OUT / "cache_variant_list.jsonl"))
    print(f"🏁 Template: {len(tdf)} baris x {tdf.shape[1]} kolom | Varian: {n} baris x {len(cols)} kolom"
          f" | detail ditimpa: {len(detail)}")


def full():
    OUT.mkdir(exist_ok=True)
    tmpl = all_templates()
    info = {t["kfaCode"]: t for t in tmpl}
    print(f"Template: {len(info)} | total varian menurut website: {sum(t.get('productVariantCount') or 0 for t in tmpl)}")
    # pohon kategori tidak diambil: kategori sudah ada di kolom tiap template & varian
    # (jalankan category_table() manual kalau rangkumannya dibutuhkan)
    cached_map(lambda c: template_row(c, info[c]), list(info), OUT / "cache_template.jsonl", "Template")
    cached_map(variant_rows_of_template, list(info), OUT / "cache_variant_list.jsonl", "Varian per template")
    export()


def detail_pass():
    """Tahap 2: ambil detail-variant tiap varian (data persis halaman detail), lalu ekspor ulang."""
    codes = [r.get("Info Produk (Kode KFA (PA))") for j in read_jsonl(OUT / "cache_variant_list.jsonl")
             for r in (j["v"] or [])]
    codes = list(dict.fromkeys(c for c in codes if c))
    cached_map(variant_row, codes, OUT / "cache_variant_detail.jsonl", "Detail varian")
    export(with_detail=True)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--sample", nargs="?", const="", default=None, help="contoh 1 template (opsional kode)")
    ap.add_argument("--detail", action="store_true", help="tahap 2: timpa dengan detail-variant per varian")
    ap.add_argument("--export", action="store_true", help="tulis ulang CSV dari cache saja")
    a = ap.parse_args()
    if a.sample is not None:
        sample(a.sample)
    elif a.export:
        export(with_detail=(OUT / "cache_variant_detail.jsonl").exists())
    elif a.detail:
        detail_pass()
    else:
        full()
