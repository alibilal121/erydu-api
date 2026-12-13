#!/bin/sh
set -eu
export UV_THREADPOOL_SIZE=1 NODE_OPTIONS=--v8-pool-size=1 DRAFT_ONLY=1
/opt/alt/alt-nodejs22/root/usr/bin/node --v8-pool-size=1 /path/to/local/workspace/audio-work/all-level2-20261015/refine-draft-packages.cjs
for slug in french german turkish arabic chinese japanese korean
do
for n in 03 04 05 06 07 08 09 10 11 12
do
/opt/alt/alt-nodejs22/root/usr/bin/node --v8-pool-size=1 /path/to/local/workspace/audio-work/all-level2-20261015/$slug-unit$n/validate-courses.cjs
done
done
