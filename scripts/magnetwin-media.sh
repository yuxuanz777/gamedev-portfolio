#!/usr/bin/env bash
# Magnetwin page media: silent loops for public/media/magnetwin/ (WSL bash + ffmpeg).
#
#   bash scripts/magnetwin-media.sh            # every clip
#   bash scripts/magnetwin-media.sh step3      # only clips whose output name starts with "step3"
#
# Source: artwork-source/magnetwin/clips/. Each clip prefers <name>-silent-nosub.mp4 (burned-in subtitles masked)
# and falls back to <name>-silent.mp4 while the masked version is missing or still being written; the report at the
# end lists which outputs are still on the subtitled placeholder. Rerun after new -nosub files land: names don't change.
#
# Output per clip: <out>.mp4 (H.264) + <out>.webm (VP9), 960×540, no audio, each ≤ 4 MB (bitrate is lowered, never the
# resolution, until both fit), plus <out>.jpg poster.
#
# ffmpeg: $FFMPEG / $FFPROBE if set, else ffmpeg on PATH, else the Windows winget build (paths are converted for it).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/artwork-source/magnetwin/clips"
OUT="$ROOT/public/media/magnetwin"
LIMIT=$((4 * 1024 * 1024))
ONLY="${1:-}"

WINGET_BIN="/mnt/c/Users/Lenovo/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0.2-full_build/bin"
if [[ -n "${FFMPEG:-}" ]]; then :;
elif command -v ffmpeg >/dev/null; then FFMPEG=ffmpeg; FFPROBE=ffprobe;
else FFMPEG="$WINGET_BIN/ffmpeg.exe"; FFPROBE="$WINGET_BIN/ffprobe.exe"; fi
FFPROBE="${FFPROBE:-${FFMPEG%ffmpeg*}ffprobe${FFMPEG##*ffmpeg}}"
# A Windows .exe needs Windows paths.
if [[ "$FFMPEG" == *.exe ]]; then P() { wslpath -w "$1"; }; NULLDEV=NUL; else P() { printf '%s' "$1"; }; NULLDEV=/dev/null; fi

mkdir -p "$OUT"
TMP="$(mktemp -d "$OUT/.tmp-XXXX")"
trap 'rm -rf "$TMP"' EXIT
REPORT=()

# out-name | source base | start s | end s ('' = to the end)
CLIPS=(
  "hero-loop|now-barehand|0|10"
  "step1-attack-deflect|step1-attack-deflect|0|"
  "step2-first-soulslike|step2-first-soulslike|0|"
  "step3-parkour|step3-parkour|0|"
  "step4-magnet-sandbox|step4-magnet-sandbox|0|"
  "step4-giant|step4-giant|0|"
  "step5-magnet-puzzles|step5-magnet-puzzles|0|"
  "step6-modules-shield|step6-modules-shield|0|"
  "step7a-guard|step7-guard-balance-throw|0|9"
  "step7b-arc-puppet|step7-guard-balance-throw|9|24.5"
  "step7c-balance|step7-guard-balance-throw|24.5|48.5"
  "step7d-throw|step7-guard-balance-throw|48.5|65.5"
  "now-barehand|now-barehand|0|"
)

probe_ok() { "$FFPROBE" -v error -show_entries format=duration -of csv=p=0 "$(P "$1")" >/dev/null 2>&1; }
duration() { "$FFPROBE" -v error -show_entries format=duration -of csv=p=0 "$(P "$1")" | tr -d '\r'; }
size_of() { stat -c %s "$1"; }

encode() { # src start end out kbps
  local src="$1" ss="$2" to="$3" out="$4" kbps="$5" range=(-ss "$ss")
  [[ -n "$to" ]] && range+=(-to "$to")
  local vf="scale=960:540:flags=lanczos,setsar=1,fps=30"
  local log; log="$(P "$TMP")/pass"
  "$FFMPEG" -v error -y "${range[@]}" -i "$(P "$src")" -an -vf "$vf" -c:v libx264 -preset slow -b:v "${kbps}k" -pix_fmt yuv420p -pass 1 -passlogfile "$log" -f mp4 "$NULLDEV"
  "$FFMPEG" -v error -y "${range[@]}" -i "$(P "$src")" -an -vf "$vf" -c:v libx264 -preset slow -b:v "${kbps}k" -maxrate "$((kbps * 3 / 2))k" -bufsize "$((kbps * 2))k" -pix_fmt yuv420p -movflags +faststart -pass 2 -passlogfile "$log" "$(P "$out.mp4")"
  "$FFMPEG" -v error -y "${range[@]}" -i "$(P "$src")" -an -vf "$vf" -c:v libvpx-vp9 -b:v "${kbps}k" -deadline good -cpu-used 4 -row-mt 1 -pass 1 -passlogfile "$log-vp9" -f webm "$NULLDEV"
  "$FFMPEG" -v error -y "${range[@]}" -i "$(P "$src")" -an -vf "$vf" -c:v libvpx-vp9 -b:v "${kbps}k" -deadline good -cpu-used 2 -row-mt 1 -pass 2 -passlogfile "$log-vp9" "$(P "$out.webm")"
}

for row in "${CLIPS[@]}"; do
  IFS='|' read -r name base ss to <<<"$row"
  [[ -n "$ONLY" && "$name" != "$ONLY"* ]] && continue
  src="$SRC/$base-silent-nosub.mp4"; kind="nosub"
  if [[ ! -f "$src" ]] || ! probe_ok "$src"; then src="$SRC/$base-silent.mp4"; kind="subtitled placeholder"; fi
  [[ -f "$src" ]] || { echo "missing source for $name" >&2; exit 1; }

  total="$(duration "$src")"
  len="$(awk -v s="$ss" -v e="${to:-$total}" 'BEGIN { printf "%.3f", e - s }')"
  # Start from what fits 4 MB with 8% headroom, capped at 1800 kbps; step down 12% until both files fit.
  kbps="$(awk -v l="$len" -v lim="$LIMIT" 'BEGIN { k = int(lim * 8 / 1024 / l * 0.92); print (k > 1800 ? 1800 : k) }')"
  for attempt in 1 2 3 4 5 6; do
    encode "$src" "$ss" "$to" "$OUT/$name" "$kbps"
    mp4="$(size_of "$OUT/$name.mp4")"; webm="$(size_of "$OUT/$name.webm")"
    (( mp4 <= LIMIT && webm <= LIMIT )) && break
    kbps=$((kbps * 88 / 100))
  done
  (( mp4 <= LIMIT && webm <= LIMIT )) || { echo "$name still over 4 MB" >&2; exit 1; }

  # Poster: one second in (past any fade from black), same size as the video.
  poster_at="$(awk -v s="$ss" -v l="$len" 'BEGIN { printf "%.2f", s + (l > 2 ? 1 : 0) }')"
  "$FFMPEG" -v error -y -ss "$poster_at" -i "$(P "$src")" -frames:v 1 -vf "scale=960:540:flags=lanczos" -q:v 4 "$(P "$OUT/$name.jpg")"

  line="$(printf '%-24s %6ss %5sk  mp4 %5s KB  webm %5s KB  jpg %4s KB  (%s)' "$name" "$len" "$kbps" $((mp4 / 1024)) $((webm / 1024)) $(( $(size_of "$OUT/$name.jpg") / 1024 )) "$kind")"
  echo "$line"; REPORT+=("$line")
done

echo; echo "== report =="; printf '%s\n' "${REPORT[@]}"
