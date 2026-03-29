#!/usr/bin/env bash

set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
local_lib_dir="$repo_root/.playwright-libs/usr/lib/x86_64-linux-gnu"

if [ -d "$local_lib_dir" ]; then
    export LD_LIBRARY_PATH="$local_lib_dir${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
fi

cd "$repo_root"
npx playwright test "$@"
