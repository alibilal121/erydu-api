#!/usr/bin/env python3
"""Stage Chirp 3 HD WAV masters and MP3 delivery files. Never changes course data.
Queue: {"items":[{"id":"...", "text":"...", "locale":"es-ES", "voice":"...Aoede", "rate":1.0}]}.
Default is a dry run. --execute requires an already configured API key and an explicit character cap.
"""
import argparse, base64, hashlib, json, os, pathlib, subprocess, time, urllib.error, urllib.request, wave
LOCALES = {"ar-XA","cmn-CN","en-GB","en-US","es-ES","tr-TR","fr-FR","de-DE","ja-JP","ko-KR"}
BASE = "https://texttospeech.googleapis.com/v1/"
BILLABLE_SYNTHESIS_ALLOWED = False  # Owner instruction, 2026-10-03: no further billing.
def payload(item):
    locale = item["locale"]
    if locale not in LOCALES:
        raise ValueError("Unsupported course locale")
    text = item["text"].strip()
    if not text or len(text.encode("utf-8")) > 4500:
        raise ValueError("Missing or oversized transcript")
    voice = item.get("voice",locale+"-Chirp3-HD-Aoede")
    if not voice.startswith(locale+"-Chirp3-HD-"):
        raise ValueError("Voice must match the transcript locale and Chirp 3 HD")
    rate = float(item.get("rate",1.0))
    if not 0.25 <= rate <= 2:
        raise ValueError("Invalid speaking rate")
    return {"input":{"text":text},"voice":{"languageCode":locale,"name":voice},"audioConfig":{"audioEncoding":"LINEAR16","speakingRate":rate}}
def fingerprint(request):
    return hashlib.sha256(json.dumps(request,ensure_ascii=False,sort_keys=True).encode("utf-8")).hexdigest()
def call_api(path,key,body=None):
    data = None if body is None else json.dumps(body,ensure_ascii=False).encode("utf-8")
    request = urllib.request.Request(BASE+path,data=data,headers={"X-Goog-Api-Key":key,"Content-Type":"application/json"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(request,timeout=60) as response:
                return json.loads(response.read())
        except urllib.error.HTTPError as exc:
            if exc.code not in (429,500,502,503,504) or attempt == 3:
                # Never print request headers, secrets or provider response bodies.
                raise RuntimeError("Google TTS returned HTTP "+str(exc.code))
            time.sleep(2**attempt)
        except urllib.error.URLError:
            # A network timeout can follow a charged request. Do not retry ambiguous outcomes.
            raise RuntimeError("Unknown request outcome; stopped to avoid duplicate spending")
def validate_wav(path):
    with wave.open(str(path),"rb") as audio:
        if audio.getsampwidth() != 2 or audio.getnframes() == 0:
            raise ValueError("Expected nonempty 16-bit PCM WAV")
        return {"sample_rate":audio.getframerate(),"channels":audio.getnchannels(),"duration_seconds":audio.getnframes()/audio.getframerate()}
def run(args):
    source = json.loads(pathlib.Path(args.queue).read_text())
    planned = [payload(item) for item in source["items"]]
    unique = {fingerprint(p):p for p in planned}
    references = {}
    for item,request in zip(source["items"],planned):
        references.setdefault(fingerprint(request),[]).append(item.get("id",item.get("exercise_id","unspecified")))
    total = sum(len(p["input"]["text"]) for p in unique.values())
    print(json.dumps({"items":len(planned),"unique_recordings":len(unique),"characters":total,"mode":"blocked_by_owner_policy" if args.execute else "dry_run","approximate_list_cost_usd":round(total*30/1000000,4),"free_tier_assumed":False}))
    if not args.execute:
        return
    if not BILLABLE_SYNTHESIS_ALLOWED:
        raise ValueError("Billable synthesis disabled by owner instruction: no further billing; no API requests made")
    if args.max_characters is None or total > args.max_characters:
        raise ValueError("An explicit sufficient --max-characters cap is required")
    key = os.environ.get("GOOGLE_TTS_API_KEY") or os.environ.get("GOOGLE_CLOUD_API_KEY")
    if not key:
        raise ValueError("Google TTS credentials are not configured; no requests made")
    out = pathlib.Path(args.output).resolve()
    out.mkdir(parents=True,exist_ok=True)
    if (out / "manifest.json").exists():
        manifest = json.loads((out / "manifest.json").read_text())
    else:
        manifest = {"provider":"Google Cloud TTS","model":"Chirp 3 HD","native_review":"not_verified","course_urls_changed":False,"items":{}}
    voices = {v["name"] for v in call_api("voices",key).get("voices",[])}
    if any(p["voice"]["name"] not in voices for p in unique.values()):
        raise ValueError("Selected voice unavailable; no synthesis requests made")
    for digest,p in unique.items():
        wav = out / (digest+".wav")
        mp3 = out / (digest+".mp3")
        old = manifest["items"].get(digest)
        if old and wav.exists() and mp3.exists():
            if hashlib.sha256(wav.read_bytes()).hexdigest() == old["wav_sha256"] and hashlib.sha256(mp3.read_bytes()).hexdigest() == old["mp3_sha256"]:
                continue
            raise ValueError("Previously verified output changed; stopped")
        if not wav.exists():
            result = call_api("text:synthesize",key,p)
            raw = base64.b64decode(result["audioContent"],validate=True)
            temp = wav.with_suffix(".partial")
            temp.write_bytes(raw)
            temp.replace(wav)
        technical = validate_wav(wav)
        delivery_temp = mp3.with_suffix(".mp3.partial")
        subprocess.run([args.ffmpeg,"-v","error","-i",str(wav),"-codec:a","libmp3lame","-b:a","192k","-f","mp3","-y",str(delivery_temp)],check=True)
        delivery_temp.replace(mp3)
        manifest["items"][digest] = {"request":p,"source_ids":references[digest],**technical,"wav_sha256":hashlib.sha256(wav.read_bytes()).hexdigest(),"mp3_sha256":hashlib.sha256(mp3.read_bytes()).hexdigest(),"pronunciation":"not_verified","license_source":"https://cloud.google.com/terms/service-terms"}
        temporary = out / "manifest.partial"
        temporary.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
        temporary.replace(out / "manifest.json")
        print("Completed "+digest[:12],flush=True)
if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("queue")
    parser.add_argument("output")
    parser.add_argument("--execute",action="store_true")
    parser.add_argument("--max-characters",type=int)
    parser.add_argument("--ffmpeg",default=os.environ.get("FFMPEG","ffmpeg"))
    try:
        run(parser.parse_args())
    except (ValueError,RuntimeError,KeyError) as exc:
        parser.exit(1,str(exc)+"\n")
