#!/usr/bin/env bash
# Makes every <name>-light.svg and <name>-dark.svg again from <name>.<type>.json: make.sh <checkout of archify>
set -euo pipefail

[[ -f "${1:-}/archify/bin/archify.mjs" ]] || { echo "usage: make.sh <checkout of archify, see README.md>" >&2; exit 1; }
archify="$(cd "$1" && pwd)/archify/bin/archify.mjs"
cd "$(dirname "${BASH_SOURCE[0]}")"
work="$(mktemp -d)"
trap 'rm -rf "${work}"' EXIT

for source in *.*.json; do
  name="${source%%.*}"
  type="${source#*.}"
  type="${type%.json}"
  node "${archify}" export-svg "${type}" "${source}" "${work}/${name}" --theme both
  for theme in light dark; do
    node restyle.mjs "${work}/${name}-${theme}.svg" "${theme}" "${name}-${theme}.svg"
  done
done
