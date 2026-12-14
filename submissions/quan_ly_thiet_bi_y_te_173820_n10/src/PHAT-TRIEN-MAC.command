#!/bin/bash
set -e
cd "$(dirname "$0")"
source scripts/mac-env.sh
th_activate
cd frontend
npm run dev
