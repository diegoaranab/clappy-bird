#!/usr/bin/env bash

set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
local_lib_dir="$repo_root/.playwright-libs"
shared_lib_dir="$local_lib_dir/usr/lib/x86_64-linux-gnu"

if [ -f "$shared_lib_dir/libnspr4.so" ] && [ -f "$shared_lib_dir/libnss3.so" ] && [ -f "$shared_lib_dir/libasound.so.2" ]; then
    echo "Local Playwright Linux libraries are already available."
    exit 0
fi

tmp_dir="$(mktemp -d)"
trap 'rm -rf "$tmp_dir"' EXIT

mkdir -p "$local_lib_dir"

cd "$tmp_dir"
apt download libnspr4 libnss3 libasound2t64

dpkg-deb -x libnspr4_*.deb "$local_lib_dir"
dpkg-deb -x libnss3_*.deb "$local_lib_dir"
dpkg-deb -x libasound2t64_*.deb "$local_lib_dir"

echo "Installed local Playwright Linux libraries into $local_lib_dir"
