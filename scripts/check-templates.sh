#!/bin/bash -
#title          :check-templates.sh
#description    :Copy, install and build every template, to prove each one still works
#author         :Cristovao Verstraeten
#date           :20261130
#version        :2026.12.01
#usage          :./scripts/check-templates.sh [template ...]
#example        :npm run check                              # all templates
#               :./scripts/check-templates.sh multilingual  # just one
#notes          :Works in a temporary folder, removed afterwards. Needs network for npm install.
#               :All templates share one npm install, so they must have the same dependencies.
#bash_version   :5.0+
#============================================================================

# "strict mode"
# http://redsymbol.net/articles/unofficial-bash-strict-mode/
set -euo pipefail
IFS=$'\n\t'

## VARIABLES
cwd=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
templates_dir="${cwd}/packages/cli/templates"
work_dir=$(mktemp -d)
failed=()

### FUNCTIONS
main() {
  local templates=("$@")
  if [[ ${#templates[@]} -eq 0 ]]; then
    mapfile -t templates < <(ls "${templates_dir}")
  fi

  install

  for template in "${templates[@]}"; do
    check "${template}"
  done

  report
}

# One npm install for all templates. Node finds packages in parent folders,
# so every template copied into work_dir uses it.
install() {
  echo "Installing dependencies..."
  cp "${templates_dir}/minimal/package.json" "${work_dir}/"
  (cd "${work_dir}" && npm install --prefer-offline --no-audit --no-fund --silent > /dev/null 2>&1)
}

check() {
  local template="${1}"
  local site="${work_dir}/${template}"
  echo "Checking ${template}..."

  if copy "${template}" && build "${site}" && built "${site}"; then
    echo "  ok"
  else
    echo "  FAILED"
    failed+=("${template}")
  fi
}

copy() {
  cp -r "${templates_dir}/${1}" "${work_dir}/${1}"
}

build() {
  (cd "${1}" && BASELINE_URL=https://www.example.com/ npm run build --silent > /dev/null 2>&1)
}

built() {
  [[ -f "${1}/dist/index.html" && -f "${1}/dist/sitemap.xml" ]]
}

report() {
  echo ""
  if [[ ${#failed[@]} -eq 0 ]]; then
    echo "All templates build."
  else
    echo "Failed: ${failed[*]}"
    exit 1
  fi
}

cleanup() {
  rm -rf "${work_dir}"
}

### SCRIPT
trap cleanup EXIT
cd "${cwd}"
main "$@"
