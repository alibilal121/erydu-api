#!/usr/bin/env python3
"""
Turns the manifest from scripts/english-audio.js into MP3 files with the free Edge voices (no account).

  pip install edge-tts
  node scripts/english-audio.js --manifest > manifest.json
  python3 scripts/generate-english-audio.py manifest.json ./english-a1-audio

Existing files are skipped, so it can be stopped and re-run. Words use a slower rate so they are easy to hear.
"""
import asyncio, json, os, sys

import edge_tts

VOICE = "en-US-AriaNeural"
CONCURRENCY = 4


async def one(sem, item, out_dir, failures):
    path = os.path.join(out_dir, item["file"])
    if os.path.exists(path) and os.path.getsize(path) > 800:
        return
    rate = "-15%" if " " not in item["text"].strip() else "-5%"
    async with sem:
        for attempt in range(3):
            try:
                await edge_tts.Communicate(item["text"], VOICE, rate=rate).save(path + ".part")
                os.replace(path + ".part", path)
                return
            except Exception as e:  # network hiccup: retry
                await asyncio.sleep(1 + attempt * 2)
                last = e
        failures.append((item["text"], str(last)))


async def main(manifest_path, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    items = json.load(open(manifest_path, encoding="utf-8"))
    sem = asyncio.Semaphore(CONCURRENCY)
    failures = []
    done = 0
    tasks = [asyncio.create_task(one(sem, it, out_dir, failures)) for it in items]
    for t in asyncio.as_completed(tasks):
        await t
        done += 1
        if done % 100 == 0:
            print(f"{done}/{len(items)}", flush=True)
    good = sum(1 for it in items if os.path.exists(os.path.join(out_dir, it["file"])))
    print(f"done: {good}/{len(items)} files in {out_dir}; failures: {len(failures)}")
    for t, e in failures[:10]:
        print("FAILED:", t, e)


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1], sys.argv[2]))
