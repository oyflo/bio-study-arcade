#!/bin/bash
# Double-click to start the Bio Study Arcade server (for Head-to-Head) and open the game.
# Close this window or press Ctrl+C to stop the server.
cd "$(dirname "$0")" || exit 1

# Use port 8000, or the next free one if an older server is still running there.
PORT=8000
while lsof -ti "tcp:$PORT" -sTCP:LISTEN >/dev/null 2>&1; do
  PORT=$((PORT + 1))
  [ "$PORT" -gt 8019 ] && { echo "Ports 8000-8019 are all busy. Close old server windows and try again."; sleep 5; exit 1; }
done
URL="http://localhost:$PORT/"

# Open the browser once the server is up.
if [ -z "$NO_BROWSER" ]; then
  ( for i in 1 2 3 4 5 6 7 8 9 10; do
      sleep 0.5
      curl -s -o /dev/null "$URL" && { open "$URL"; break; }
    done ) &
fi

exec python3 -u server.py "$PORT"
