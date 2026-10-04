#!/usr/bin/env python3
"""Download authorized audition outputs and check actual encoding, decoding and peaks.
No database writes and no live asset replacement. Outputs remain under the supplied folder.
"""
import argparse, hashlib, json, os, pathlib, subprocess, tempfile, urllib.request
def checked_file(item, folder, ffmpeg, ffprobe):
    target = folder / item["filename"]
    if pathlib.Path(item["filename"]).name != item["filename"]:
        raise ValueError("Filename must not contain a path")
    if not item["result_url"].startswith("https://d8j0ntlcm91z4.cloudfront.net/"):
        raise ValueError("Unapproved generation download host")
    if not target.exists():
        with urllib.request.urlopen(item["result_url"], timeout=60) as response:
            data = response.read(10 * 1024 * 1024 + 1)
        if len(data) > 10 * 1024 * 1024 or not data:
            raise ValueError("Empty or oversized audio output")
        temp = target.with_suffix(".partial")
        temp.write_bytes(data)
        temp.replace(target)
    probe = subprocess.run([ffprobe,"-v","error","-show_streams","-show_format","-of","json",str(target)],stdout=subprocess.PIPE,stderr=subprocess.PIPE,universal_newlines=True,check=True)
    metadata = json.loads(probe.stdout)
    streams = [s for s in metadata["streams"] if s["codec_type"] == "audio"]
    if len(streams) != 1:
        raise ValueError("Expected exactly one audio stream")
    stream = streams[0]
    duration = float(metadata["format"]["duration"])
    if duration < 0.3 or duration > 120:
        raise ValueError("Unexpected audition duration")
    result = subprocess.run([ffmpeg,"-v","info","-i",str(target),"-af","volumedetect","-f","null","-"],stdout=subprocess.PIPE,stderr=subprocess.PIPE,universal_newlines=True,check=True)
    levels = [line.split("]")[-1].strip() for line in result.stderr.splitlines() if "mean_volume:" in line or "max_volume:" in line]
    return {"code":item["code"],"filename":item["filename"],"bytes":target.stat().st_size,"sha256":hashlib.sha256(target.read_bytes()).hexdigest(),"codec":stream["codec_name"],"sample_rate":int(stream["sample_rate"]),"channels":stream["channels"],"bit_rate":int(metadata["format"].get("bit_rate",0)),"duration_seconds":duration,"decode":"passed","levels":levels,"pronunciation":"not_verified","transcript_match":"not_verified","lossless_master":"not_supplied_by_adapter"}
def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("manifest")
    parser.add_argument("output")
    parser.add_argument("--ffmpeg",default=os.environ.get("FFMPEG","ffmpeg"))
    parser.add_argument("--ffprobe",default=os.environ.get("FFPROBE","ffprobe"))
    args = parser.parse_args()
    manifest = json.loads(pathlib.Path(args.manifest).read_text())
    folder = pathlib.Path(args.output).resolve()
    folder.mkdir(parents=True,exist_ok=True)
    rows = []
    for item in manifest["items"]:
        row = checked_file(item,folder,args.ffmpeg,args.ffprobe)
        rows.append(row)
        print(item["code"] + ": decode passed",flush=True)
    report = {"purpose":"audition_only","items":rows,"native_review":"not_verified","deployed_to_course":False}
    (folder / "technical-qa.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
    print("Verified "+str(len(rows))+" files. No course URLs changed.")
if __name__ == "__main__":
    main()
