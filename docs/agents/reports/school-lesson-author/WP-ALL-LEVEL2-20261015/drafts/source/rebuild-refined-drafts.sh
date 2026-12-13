#!/bin/sh
set -eu
export UV_THREADPOOL_SIZE=1 NODE_OPTIONS=--v8-pool-size=1
/opt/alt/alt-nodejs22/root/usr/bin/node --v8-pool-size=1 /path/to/local/workspace/audio-work/all-level2-20261015/refine-draft-banks.cjs
for code in DE TR AR JA
do
/opt/alt/alt-nodejs22/root/usr/bin/node --v8-pool-size=1 /path/to/local/workspace/audio-work/all-level2-20261015/build-remaining-drafts.cjs "$code"
done
