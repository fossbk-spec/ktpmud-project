#!/bin/bash
set -e
cd "$(dirname "$0")"
source scripts/mac-env.sh
th_activate
node scripts/clear-bootstrap.mjs
