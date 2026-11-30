#!/usr/bin/env bash
# Return to Azeroth map rewards: one silent loop per chapter of the final walkthrough, into public/media/rta/.
#
#   bash scripts/rta-media.sh            # every clip
#   bash scripts/rta-media.sh hogger     # only clips whose name starts with "hogger"
#
# Source (read-only, never written): E:\GameProjects\UE\ReturnToAzeroth\Claude outputs\demo_edit\
# RTA_Northshire_Walkthrough_1080p60.mp4, the cut that is embedded on the page. Chapter times come from build\captions.ass;
# each clip is an 8–12 s stretch of that chapter with the clearest fighting, outside the sped-up parts.
# Output per clip: <name>.mp4 (H.264 + AAC) + <name>.webm (VP9 + Opus), 960×540, each ≤ 4 MB, plus <name>.jpg poster.
# The page plays them muted; the clip's own sound can be switched on.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC_FILE="${RTA_WALKTHROUGH:-/mnt/e/GameProjects/UE/ReturnToAzeroth/Claude outputs/demo_edit/RTA_Northshire_Walkthrough_1080p60.mp4}"
OUT="$ROOT/public/media/rta"
LIMIT=$((4 * 1024 * 1024))
ONLY="${1:-}"

WINGET_BIN="/mnt/c/Users/Lenovo/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0.2-full_build/bin"
if [[ -n "${FFMPEG:-}" ]]; then :;
elif command -v ffmpeg >/dev/null; then FFMPEG=ffmpeg; FFPROBE=ffprobe;
else FFMPEG="$WINGET_BIN/ffmpeg.exe"; FFPROBE="$WINGET_BIN/ffprobe.exe"; fi
if [[ "$FFMPEG" == *.exe ]]; then P() { wslpath -w "$1"; }; NULLDEV=NUL; else P() { printf '%s' "$1"; }; NULLDEV=/dev/null; fi

mkdir -p "$OUT"
TMP="$(mktemp -d "$OUT/.tmp-XXXX")"
trap 'rm -rf "$TMP"' EXIT
REPORT=()

# out-name | start s | end s   (chapter → walkthrough time)
CLIPS=(
  "gate|15.8|27.8"          # I The Sealed Gate: barred gate, loot the fallen soldier, mine key, open the gate
  "kobold|47.5|58.5"        # II Kobold Tunnels: sword-and-shield fighting
  "restless|126.5|137.5"    # III The Restless Dead: class skills clear a crowd
  "gnoll|142.2|153.2"       # IV Gnoll Camp: gnolls in packs
  "shafts|180.4|191.4"      # V The Old Shafts: interrupt the casters
  "hogger|218.6|229.6"      # Hogger's Den: read the wind-up, dodge, punish
  "return|327.9|338.4"      # VI Return to Northshire: out into Northshire Valley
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
  "$FFMPEG" -v error -y "${range[@]}" -i "$(P "$src")" -vf "$vf" -c:a aac -b:a 96k -ac 2 -c:v libx264 -preset slow -b:v "${kbps}k" -maxrate "$((kbps * 3 / 2))k" -bufsize "$((kbps * 2))k" -pix_fmt yuv420p -movflags +faststart -pass 2 -passlogfile "$log" "$(P "$out.mp4")"
  "$FFMPEG" -v error -y "${range[@]}" -i "$(P "$src")" -an -vf "$vf" -c:v libvpx-vp9 -b:v "${kbps}k" -deadline good -cpu-used 4 -row-mt 1 -pass 1 -passlogfile "$log-vp9" -f webm "$NULLDEV"
  "$FFMPEG" -v error -y "${range[@]}" -i "$(P "$src")" -vf "$vf" -c:a libopus -b:a 64k -ac 2 -c:v libvpx-vp9 -b:v "${kbps}k" -deadline good -cpu-used 2 -row-mt 1 -pass 2 -passlogfile "$log-vp9" "$(P "$out.webm")"
}

[[ -f "$SRC_FILE" ]] || { echo "missing source: $SRC_FILE" >&2; exit 1; }
for row in "${CLIPS[@]}"; do
  IFS='|' read -r name ss to <<<"${row%%#*}"
  name="${name// /}"; ss="${ss// /}"; to="${to// /}"
  [[ -n "$ONLY" && "$name" != "$ONLY"* ]] && continue
  src="$SRC_FILE"
  len="$(awk -v s="$ss" -v e="$to" 'BEGIN { printf "%.3f", e - s }')"
  kbps="$(awk -v l="$len" -v lim="$LIMIT" 'BEGIN { k = int(lim * 8 / 1024 / l * 0.92); print (k > 1800 ? 1800 : k) }')"
  for attempt in 1 2 3 4 5 6; do
    encode "$src" "$ss" "$to" "$OUT/$name" "$kbps"
    mp4="$(size_of "$OUT/$name.mp4")"; webm="$(size_of "$OUT/$name.webm")"
    (( mp4 <= LIMIT && webm <= LIMIT )) && break
    kbps=$((kbps * 88 / 100))
  done
  (( mp4 <= LIMIT && webm <= LIMIT )) || { echo "$name still over 4 MB" >&2; exit 1; }
  poster_at="$(awk -v s="$ss" 'BEGIN { printf "%.2f", s + 2 }')"
  "$FFMPEG" -v error -y -ss "$poster_at" -i "$(P "$src")" -frames:v 1 -vf "scale=960:540:flags=lanczos" -q:v 4 "$(P "$OUT/$name.jpg")"
  line="$(printf '%-10s %6ss %5sk  mp4 %5s KB  webm %5s KB  jpg %4s KB' "$name" "$len" "$kbps" $((mp4 / 1024)) $((webm / 1024)) $(( $(size_of "$OUT/$name.jpg") / 1024 )))"
  echo "$line"; REPORT+=("$line")
done

echo; echo "== report =="; printf '%s\n' "${REPORT[@]}"
