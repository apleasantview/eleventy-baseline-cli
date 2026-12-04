#!/bin/bash -
#title          :release-version.sh
#description    :Set one version on all three packages
#author         :Cristovao Verstraeten
#date           :20261204
#version        :2026.12.04
#usage          :./scripts/release-version.sh <version>
#example        :./scripts/release-version.sh 0.2.0
#notes          :The two wrappers pin the core exactly, so their dependency moves with it.
#               :Refreshes package-lock.json. Run npm test afterwards.
#bash_version   :5.0+
#============================================================================

# "strict mode"
# http://redsymbol.net/articles/unofficial-bash-strict-mode/
set -euo pipefail
IFS=$'\n\t'

## VARIABLES
cwd=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
packages_dir="${cwd}/packages"
core="@apleasantview/eleventy-baseline"
version="${1:-}"

### FUNCTIONS
main() {
  check_version
  set_core
  set_wrapper "create-eleventy-baseline"
  set_wrapper "eleventy-baseline"
  refresh_lockfile
  echo "All three packages are at ${version}."
}

check_version() {
  if [[ -z "${version}" ]]; then
    echo "Usage: ./scripts/release-version.sh <version>"
    exit 1
  fi
}

set_core() {
  echo "packages/cli"
  (cd "${packages_dir}/cli" && npm pkg set "version=${version}")
}

set_wrapper() {
  echo "packages/${1}"
  (cd "${packages_dir}/${1}" && npm pkg set "version=${version}" "dependencies.${core}=${version}")
}

refresh_lockfile() {
  echo "package-lock.json"
  npm install --package-lock-only --no-audit --no-fund --silent
}

### SCRIPT
cd "${cwd}"
main
