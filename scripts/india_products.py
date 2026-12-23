#!/usr/bin/env python3
"""Reads the Open Food Facts CSV (gzip) on stdin and writes products sold in India as JSON lines."""
import csv, gzip, json, sys
csv.field_size_limit(10**9)
rows = csv.reader((l.decode('utf8', 'replace') for l in gzip.GzipFile(fileobj=sys.stdin.buffer)), delimiter='\t', quoting=csv.QUOTE_NONE)
head = next(rows); country = head.index('countries_tags')
want = {k: i for i, k in enumerate(head) if k.endswith('_100g') or k in
        ('code product_name brands quantity serving_size serving_quantity countries_tags categories_tags labels_tags '
         'ingredients_text ingredients_analysis_tags unique_scans_n last_modified_t').split()}
for r in rows:
    if len(r) > country and 'en:india' in r[country].split(','):
        print(json.dumps({k: r[i] for k, i in want.items() if i < len(r) and r[i]}, ensure_ascii=False))
