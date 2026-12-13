#!/bin/sh
set -eu
export UV_THREADPOOL_SIZE=1 NODE_OPTIONS=--v8-pool-size=1
unset DRAFT_ONLY
for n in 03 04 05 06 07 08 09 10 11 12
do
/opt/alt/alt-nodejs22/root/usr/bin/node --v8-pool-size=1 /path/to/local/workspace/audio-work/all-level2-20261015/chinese-unit$n/validate-courses.cjs
done
for n in 03 04 05
do
/opt/alt/alt-nodejs22/root/usr/bin/node --v8-pool-size=1 /path/to/local/workspace/audio-work/all-level2-20261015/japanese-unit$n/validate-courses.cjs
done
