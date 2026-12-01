#!/bin/bash
set -e
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo 'Install Node.js 22.13 or later from https://nodejs.org, then open this file again.'
  read -r -p 'Press Return to close.'
  exit 1
fi
if [ ! -d node_modules ]; then npm ci; fi
printf '\nForeTrack will be available at http://127.0.0.1:5173\nKeep this window open while using the website.\n\n'
npm run dev
