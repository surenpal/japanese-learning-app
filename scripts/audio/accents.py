"""
Looks up the pitch accent of lesson words in UniDic (NINJAL), to check the voice engine against it.

    pip install unidic-lite fugashi
    npx tsx scripts/build-audio.ts --list-words | python3 scripts/audio/accents.py > scripts/audio/accents.json

Input: one JSON object per line, {"text": "橋", "reading": "はし"}.
Output: {"橋|はし": [2]}, the accepted accent positions (0 = flat). Only words that UniDic has as one entry.
"""
import json
import sys

import fugashi
import unidic_lite

tagger = fugashi.GenericTagger(f'-r /dev/null -d "{unidic_lite.DICDIR}"')
KANA_FIELD, ACCENT_FIELD = 9, 23  # pron, aType in the UniDic 2.1.2 feature list


def katakana(text):
    return "".join(chr(ord(c) + 0x60) if "ぁ" <= c <= "ゖ" else c for c in text)


def long_vowels(kana):
    """UniDic writes long vowels as ー. Write the lesson's reading the same way."""
    rows = {"ア": "アカガサザタダナハバパマヤラワャ", "ウ": "ウクグスズツヅヌフブプムユルュオコゴソゾトドノホボポモヨロョ",
            "イ": "イキギシジチヂニヒビピミリエケゲセゼテデネヘベペメレ", "オ": "オコゴソゾトドノホボポモヨロョ", "エ": "エケゲセゼテデネヘベペメレ"}
    out = ""
    for c in kana:
        out += "ー" if out and c in rows and out[-1] in rows[c] else c
    return out.replace("ヅ", "ズ").replace("ヂ", "ジ")


result = {}
for line in sys.stdin:
    word = json.loads(line)
    want = {long_vowels(katakana(word["reading"])), katakana(word["reading"])}
    accents = []
    for path in tagger.nbestToNodeList(word["text"], 30) if len(word["text"]) < 12 else []:
        if len(path) != 1 or len(path[0].feature) <= ACCENT_FIELD:
            continue
        feature = path[0].feature
        if feature[KANA_FIELD] in want or long_vowels(feature[KANA_FIELD]) in want:
            accents += [int(a) for a in feature[ACCENT_FIELD].split(",") if a.isdigit()]
    if accents:
        result[f'{word["text"]}|{word["reading"]}'] = sorted(set(accents), key=accents.index)
rows = [f"{json.dumps(k, ensure_ascii=False)}: {v}" for k, v in sorted(result.items())]
print("{\n" + ",\n".join(rows) + "\n}")
