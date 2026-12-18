#!/usr/bin/env bash
# Export the deck's final states to slides.pdf with headless Chrome or Edge (Git Bash / Linux).
set -euo pipefail
dir=$(cd -- "$(dirname -- "$0")" && pwd)
for c in "${BROWSER_BIN:-}" "/c/Program Files/Google/Chrome/Application/chrome.exe" \
         "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" "$(command -v chromium || true)" \
         "$(command -v google-chrome || true)"; do
    [[ -n "$c" && -x "$c" ]] && break
done
if command -v cygpath >/dev/null; then web=$(cygpath -m "$dir"); url="file:///$web"; out="$web/slides.pdf"
else url="file://$dir"; out="$dir/slides.pdf"; fi
"$c" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=4000 \
    --print-to-pdf="$out" "$url/index.html?print"
echo "wrote $out"
