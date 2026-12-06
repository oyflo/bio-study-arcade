# Bio Study Arcade

Pixel-art study games for intro biology, chapters 1-10 and 12-17. Pick a chapter, then a game:

| Game | How it plays |
|---|---|
| **Gene Dive** | Type the answer, crack the key word letter by letter, or pick it. Missed questions come back. |
| **Gene Atlas Expedition** | Pin the answer on a map of the chapter's key words. Rarer answers travel farther. |
| **Codon Cracker** | Guess the hidden word from a clue, with colored letter feedback. |
| **Summit Flight** | Fly a biplane over taller and taller mountains. Accurate answers climb 50-500 ft. |
| **Head-to-Head** | Multiplayer quiz race. |
| **Gene Dive Multiplayer** | Multiplayer race to the peak. |

The single-player games run entirely in the browser. Progress is saved in your own browser only.

## Multiplayer

The two multiplayer games need one computer to host, with everyone on the same Wi-Fi or hotspot.
The host needs Python 3; nobody else needs to install anything.

1. Download this repo (Code > Download ZIP) and unzip it.
2. In a terminal in that folder, run `python3 server.py`.
3. Everyone opens the "Others join at" address it prints, starting with `http://`.

On a recent Mac, if others can't connect, turn on your terminal app under
System Settings > Privacy & Security > Local Network, then restart the server.

## Adding or editing questions

Each chapter is one file in `data/`. The format is described in `data/SCHEMA.md`.

Inspired by the mechanics of farflung.game, Wordle and krillion.io. Not affiliated with any of them.
