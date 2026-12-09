#!/usr/bin/env python3
"""
COSPA MAP データ検証・国土地理院ジオコーディング補正・JS同期スクリプト

使い方:
  python3 scripts/sync_and_validate.py                 # スキーマ・重複検証 + サマリー表示
  python3 scripts/sync_and_validate.py --sync          # 検証 + data/restaurants.js を同期生成
  python3 scripts/sync_and_validate.py --geocode       # 国土地理院APIで住所→座標のズレを検査（150m以上を警告）
  python3 scripts/sync_and_validate.py --fix-coords --sync  # ズレ座標を自動補正し JSON/JS を保存
"""

import argparse
import json
import math
import re
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
JSON_PATH = ROOT / "data" / "restaurants.json"
JS_PATH = ROOT / "data" / "restaurants.js"

VALID_PREFECTURES = {"東京", "神奈川"}
VALID_GENRES = {
    "海鮮・寿司",
    "肉・焼肉・とんかつ",
    "居酒屋・せんべろ",
    "中華・町中華",
    "定食・洋食",
    "イタリアン・ビストロ・その他",
}
VALID_SITUATIONS = {
    "1人サク飯",
    "ガッツリランチ",
    "せんべろ・飲み会",
    "デート高見え",
    "週末ご褒美",
}
VALID_BUDGETS = {"〜1,000円", "1,000〜2,000円", "2,000〜4,000円", "4,000円〜"}
VALID_COSPA_TAGS = {"原価バグ", "ボリューム爆発", "せんべろ神", "高見え最強"}

REQUIRED_FIELDS = [
    "id",
    "name",
    "prefecture",
    "area",
    "station",
    "address",
    "lat",
    "lng",
    "genre",
    "situations",
    "budgetTier",
    "budgetMin",
    "budgetMax",
    "signatureMenu",
    "signaturePrice",
    "cospaScore",
    "cospaTag",
    "catchCopy",
    "reason",
    "snsAngle",
    "tips",
    "sourceNote",
]


def haversine_m(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    r = 6371000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def normalize_text(s: str) -> str:
    return re.sub(r"[\s　・\-ー]", "", s or "").lower()


def strip_building(address: str) -> list[str]:
    """国土地理院API向けに住所文字列の検索候補（フル→ビル名除去→番地短縮）を返す"""
    addr = address.strip()
    candidates = [addr]
    # スペース以降（ビル名・階数）を除去
    no_space = re.split(r"[\s　]+", addr)[0]
    if no_space and no_space not in candidates:
        candidates.append(no_space)
    # 末尾の号・階表記の簡略化（例: 1-2-3-4F -> 1-2-3）
    m = re.match(r"^([^\d０-９]+[\d０-９]+(?:[-−ー丁目番地]+[\d０-９]+){0,2})", no_space)
    if m and m.group(1) not in candidates:
        candidates.append(m.group(1))
    return candidates


def gsi_geocode(address: str) -> tuple[float, float, str] | None:
    """国土地理院 住所検索APIで (lat, lng, matched_title) を返す（macOSネイティブTLS対応のためcurl優先）"""
    for query in strip_building(address):
        url = "https://msearch.gsi.go.jp/address-search/AddressSearch?q=" + urllib.parse.quote(query)
        results = None
        try:
            proc = subprocess.run(
                ["curl", "-fsSL", "--max-time", "10", "-A", "COSPA-MAP-Validator/1.0", url],
                capture_output=True,
                text=True,
                check=True,
            )
            results = json.loads(proc.stdout)
        except Exception as exc:
            print(f"  [WARN] Geocode error for '{query}': {exc}", file=sys.stderr)
            return None
        if results:
            best = results[0]
            coords = best.get("geometry", {}).get("coordinates")
            title = best.get("properties", {}).get("title", "")
            if coords and len(coords) >= 2:
                lng, lat = float(coords[0]), float(coords[1])
                return (round(lat, 6), round(lng, 6), title)
        time.sleep(0.12)
    return None


def validate_data(data: list[dict]) -> list[str]:
    errors: list[str] = []
    seen_ids: set[str] = set()
    seen_names: dict[str, str] = {}

    for idx, item in enumerate(data):
        label = item.get("id") or f"index[{idx}]"
        for field in REQUIRED_FIELDS:
            if field not in item or item[field] in (None, "", []):
                errors.append(f"{label}: 必須項目 '{field}' が空または欠落")

        item_id = item.get("id", "")
        if item_id in seen_ids:
            errors.append(f"{label}: id が重複")
        seen_ids.add(item_id)

        norm_name = normalize_text(item.get("name", ""))
        if norm_name in seen_names:
            errors.append(f"{label}: 店名 '{item.get('name')}' が {seen_names[norm_name]} と重複の疑い")
        else:
            seen_names[norm_name] = label

        if item.get("prefecture") not in VALID_PREFECTURES:
            errors.append(f"{label}: prefecture '{item.get('prefecture')}' が不正")
        if item.get("genre") not in VALID_GENRES:
            errors.append(f"{label}: genre '{item.get('genre')}' が不正")
        if item.get("budgetTier") not in VALID_BUDGETS:
            errors.append(f"{label}: budgetTier '{item.get('budgetTier')}' が不正")
        if item.get("cospaTag") not in VALID_COSPA_TAGS:
            errors.append(f"{label}: cospaTag '{item.get('cospaTag')}' が不正")

        sits = item.get("situations", [])
        if not isinstance(sits, list) or not sits:
            errors.append(f"{label}: situations は1件以上の配列が必要")
        else:
            for s in sits:
                if s not in VALID_SITUATIONS:
                    errors.append(f"{label}: situation '{s}' が不正")

        score = item.get("cospaScore")
        if not isinstance(score, (int, float)) or not (80 <= score <= 99):
            errors.append(f"{label}: cospaScore '{score}' が 80〜99 の範囲外")

        bmin, bmax = item.get("budgetMin"), item.get("budgetMax")
        if not isinstance(bmin, (int, float)) or not isinstance(bmax, (int, float)) or bmin > bmax:
            errors.append(f"{label}: budgetMin({bmin}) / budgetMax({bmax}) が不正")

        lat, lng = item.get("lat"), item.get("lng")
        if not isinstance(lat, (int, float)) or not isinstance(lng, (int, float)):
            errors.append(f"{label}: lat/lng が数値ではない")
        elif not (35.1 <= lat <= 35.95 and 138.9 <= lng <= 140.0):
            errors.append(f"{label}: lat({lat}), lng({lng}) が東京・神奈川の範囲外")

    return errors


def print_summary(data: list[dict]) -> None:
    print(f"\n=== COSPA MAP データサマリー（全 {len(data)} 軒）===")
    print("都道府県:", dict(Counter(d["prefecture"] for d in data)))
    print("ジャンル:", dict(Counter(d["genre"] for d in data)))
    print("シチュエーション:", dict(Counter(s for d in data for s in d["situations"])))
    print("予算帯:", dict(Counter(d["budgetTier"] for d in data)))
    print("コスパタグ:", dict(Counter(d["cospaTag"] for d in data)))
    areas = Counter((d["prefecture"], d["area"]) for d in data)
    print(f"エリア数: {len(areas)} エリア")


def write_js(data: list[dict]) -> None:
    content = (
        "// Auto-generated from data/restaurants.json for file:// compatibility\n"
        "window.COSPA_RESTAURANTS = "
        + json.dumps(data, ensure_ascii=False, indent=2)
        + ";\n"
    )
    JS_PATH.write_text(content, encoding="utf-8")
    print(f"[SYNC] {JS_PATH.relative_to(ROOT)} を更新しました（{len(data)} 軒）")


def main() -> int:
    parser = argparse.ArgumentParser(description="COSPA MAP データ検証・座標補正・JS同期")
    parser.add_argument("--geocode", action="store_true", help="国土地理院APIで座標ズレを検証")
    parser.add_argument("--fix-coords", action="store_true", help="150m以上のズレ座標を自動補正してJSON保存")
    parser.add_argument("--threshold", type=float, default=150.0, help="座標ズレ警告しきい値(m)")
    parser.add_argument("--sync", action="store_true", help="data/restaurants.js を同期生成")
    args = parser.parse_args()

    data = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    errors = validate_data(data)
    if errors:
        print(f"[FAIL] バリデーションエラー {len(errors)} 件:")
        for e in errors:
            print("  -", e)
        return 1
    print(f"[PASS] スキーマ・重複バリデーション OK（{len(data)} 軒）")

    if args.geocode or args.fix_coords:
        print(f"\n[GEOCODE] 国土地理院APIで住所→座標を検証中（しきい値: {args.threshold:.0f}m）...")
        fixed_count = 0
        flagged_count = 0
        for item in data:
            res = gsi_geocode(item["address"])
            time.sleep(0.15)
            if not res:
                print(f"  [MISS] {item['id']} {item['name']} ({item['address']}) -> ジオコード失敗")
                continue
            glat, glng, title = res
            dist = haversine_m(item["lat"], item["lng"], glat, glng)
            if dist >= args.threshold:
                flagged_count += 1
                print(
                    f"  [DIFF {dist:6.0f}m] {item['id']} {item['name']} | "
                    f"現在({item['lat']}, {item['lng']}) -> GSI({glat}, {glng}) [{title}]"
                )
                if args.fix_coords:
                    item["lat"] = glat
                    item["lng"] = glng
                    fixed_count += 1
            else:
                print(f"  [OK   {dist:6.0f}m] {item['id']} {item['name']}")
        print(f"[GEOCODE] 完了: ズレ検知 {flagged_count} 件 / 自動補正 {fixed_count} 件")
        if args.fix_coords and fixed_count > 0:
            JSON_PATH.write_text(
                json.dumps(data, ensure_ascii=False, indent=2) + "\n",
                encoding="utf-8",
            )
            print(f"[SAVE] {JSON_PATH.relative_to(ROOT)} の座標を更新しました")

    if args.sync:
        write_js(data)

    print_summary(data)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
