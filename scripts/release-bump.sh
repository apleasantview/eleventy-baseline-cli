#!/bin/bash -
#title          :release-bump.sh
#description    :Write versions into every template
#author         :Cristovao Verstraeten
#date           :20261201
#version        :2026.12.01
#usage          :./scripts/release-bump.sh
#example        :npm run bump    # after editing versions.json
#notes          :Versions are written exactly as listed, pinned. Run npm run check afterwards.
#bash_version   :5.0+
#============================================================================

# "strict mode"
# http://redsymbol.net/articles/unofficial-bash-strict-mode/
set -euo pipefail
IFS=$'\n\t'

## VARIABLES
cwd=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
templates_dir="${cwd}/packages/cli/templates"

### FUNCTIONS
main() {
  # Read versions.json with Node. Prints one "dependencies.name=version" line per entry.
  local deps
  mapfile -t deps < <(node -e 'for (const [n, v] of Object.entries(require("./versions.json"))) console.log(`dependencies.${n}=${v}`)')

  for dir in "${templates_dir}"/*/; do
    echo "${dir#"${cwd}"/}"
    (cd "${dir}" && npm pkg set "${deps[@]}")
  done
}

### SCRIPT
cd "${cwd}"
main "$@"
