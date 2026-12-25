#!/bin/sh
# Puts an earlier released version of the app back online. Diaries live on people's phones and aren't touched.
#   sh scripts/rollback.sh            goes back one release
#   sh scripts/rollback.sh <commit>   goes back to that commit
set -e
cd "$(dirname "$0")/.."
to="${1:-$(git log -2 --format=%H -- docs/index.html | tail -1)}"
git checkout "$to" -- docs
echo "docs/ is now the version from $(git log -1 --format='%h, %s' "$to"). Check it, then commit and push to release it."
