#!/bin/sh
# Met yt-dlp à jour au démarrage puis chaque jour (YouTube change souvent, yt-dlp suit).
pip3 install -q --break-system-packages -U "yt-dlp[default]" 2>/dev/null || true
( while sleep 86400; do pip3 install -q --break-system-packages -U "yt-dlp[default]" 2>/dev/null; done ) &
exec node server.js
