#!/usr/bin/env python3
"""
Make the HSK1 audio clips (one MP3 per unique Chinese text) with the free Microsoft Edge voices.

  node scripts/hsk1-audio.js --list > clips.json          # what to make (text -> file name)
  python3 scripts/generate-hsk1-audio.py clips.json OUTDIR [--voice zh-CN-XiaoxiaoNeural] [--rate -10%] [--dry-run]

- Skips clips that already exist (and are not empty), so it is safe to run again after a failure.
- Writes each file under a temporary name and renames it when complete, so a half-written MP3 is never served.
- Retries each clip a few times, then reports the ones that failed and exits with an error.
- Needs:  pip install edge-tts   (a virtual environment is fine)

Voices: zh-CN-XiaoxiaoNeural (female, default), zh-CN-YunxiNeural (male), zh-CN-XiaoyiNeural (female).
This uses an unofficial route to Microsoft's voices. The MP3 files are ordinary files: to switch to an
official service later (Azure, Google), regenerate the same file names and nothing else changes.
"""
import argparse
import asyncio
import json
import os
import sys

MIN_BYTES = 1000  # a real spoken clip is always bigger than this
TRIES = 4


async def make_one(communicate_cls, text, path, voice, rate):
    tmp = path + '.part'
    last = None
    for attempt in range(1, TRIES + 1):
        try:
            await communicate_cls(text, voice, rate=rate).save(tmp)
            if os.path.getsize(tmp) < MIN_BYTES:
                raise RuntimeError('audio too small (%d bytes)' % os.path.getsize(tmp))
            os.replace(tmp, path)
            return None
        except Exception as e:  # noqa: BLE001 - report every kind of failure per clip
            last = '%s: %s' % (type(e).__name__, e)
            if os.path.exists(tmp):
                os.remove(tmp)
            await asyncio.sleep(1.5 * attempt)
    return last


async def run(clips, outdir, voice, rate, dry_run, communicate_cls, workers=3):
    todo, have = [], 0
    for c in clips:
        path = os.path.join(outdir, c['file'])
        if os.path.exists(path) and os.path.getsize(path) >= MIN_BYTES:
            have += 1
        else:
            todo.append((c['text'], path))
    print('clips: %d | already made: %d | to make: %d | voice: %s | rate: %s' % (len(clips), have, len(todo), voice, rate))
    if dry_run or not todo:
        print('dry run: nothing written' if dry_run else 'nothing to do')
        return 0
    os.makedirs(outdir, exist_ok=True)
    sem = asyncio.Semaphore(workers)
    failed = []

    async def guarded(text, path):
        async with sem:
            err = await make_one(communicate_cls, text, path, voice, rate)
            if err:
                failed.append((text, err))
            else:
                print('ok  %s -> %s' % (text, os.path.basename(path)))

    await asyncio.gather(*(guarded(t, p) for t, p in todo))
    print('made: %d | failed: %d' % (len(todo) - len(failed), len(failed)))
    for t, e in failed:
        print('FAILED %s  %s' % (t, e))
    return 1 if failed else 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('clips_json')
    ap.add_argument('outdir')
    ap.add_argument('--voice', default='zh-CN-XiaoxiaoNeural')
    ap.add_argument('--rate', default='-10%')
    ap.add_argument('--dry-run', action='store_true')
    a = ap.parse_args()
    with open(a.clips_json, encoding='utf-8') as f:
        clips = json.load(f)
    if a.dry_run:
        cls = None
    else:
        import edge_tts
        cls = edge_tts.Communicate
    sys.exit(asyncio.run(run(clips, a.outdir, a.voice, a.rate, a.dry_run, cls)))


if __name__ == '__main__':
    main()
