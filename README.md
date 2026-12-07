# Bio Study Arcade

Pixel-art study games for intro biology, chapters 1-10 and 12-17. Pick a chapter (or **Pick several**), then a game:

| Game | How it plays |
|---|---|
| **Gene Dive** | Type the answer, crack the key word letter by letter, or pick it. Missed questions come back. |
| **Gene Atlas Expedition** | Pin the answer on a map of the chapter's key words. Rarer answers travel farther. |
| **Codon Cracker** | Guess the hidden word from a clue, with colored letter feedback. |
| **Summit Flight** | Every right answer flies a biplane past a mountain. Accurate answers climb 50-500 ft, and extra height saves you on a miss. |
| **Head-to-Head** | Multiplayer quiz race. |
| **Gene Dive Multiplayer** | Multiplayer race to the peak. Every right answer flies past a mountain, and a miss drops you back. |

**Lab Exam Part 2** (labs 9-12) has the same two games, **Lab Dive** and **Lab Dive Multiplayer**, with pictures to identify.

There is also **Practice Exam 4** (chapters 14-17), with its own section in the menu:

| Game | How it plays |
|---|---|
| **Exam Dive** | Gene Dive on the exam's questions and choices, with a grade at the end. |
| **Exam Dive Multiplayer** | The same questions as a race to the peak. The host can also play them as a quick quiz. |

The single-player games run entirely in the browser. Progress is saved in your own browser only.

### The journey in Summit Flight

Each question is one mountain, and the scenery changes on the way. Runs of up to 30 questions stay on Earth. Longer runs
climb to the edge of space, then go on to the Moon (about mountain 18), Mars (about 25) and stranger worlds. Each new
world in space repairs one engine patch. Use **Pick several** to get enough questions for the 40-peak space run.

## Multiplayer

### Online

Play with friends anywhere, with nothing to install: <https://oyflo.github.io/bio-study-arcade/>

1. One player opens a multiplayer game and presses **Create a room**.
2. They press **Copy link** and send it. Friends open the link, pick a name and press **Join**.
   Typing the 6-letter code on the entry screen works too.
3. The host picks the chapter (or the practice exam) and game, then starts.

Good to know:

- The room runs in the host's browser. If the host leaves, closes or reloads the tab, the room closes for everyone.
- A room holds up to 8 players.
- Browsers connect to each other directly, so people in a room can see each other's IP address. Play with people you know.
- Some school, work and mobile networks block direct connections, and there is no relay to fall back on.
  If joining fails there, try another Wi-Fi or a phone hotspot, or host on one Wi-Fi as below.
- Finding each other uses [PeerJS](https://peerjs.com) (loaded from cdnjs) and its free public server, plus public
  STUN servers from Google and Cloudflare. They are only contacted when someone creates or joins an online room.
- Games are for fun, not for grades: the host's browser keeps score, and typed answers are checked by each player's own page.

### On one Wi-Fi, without the internet

One computer hosts, with everyone on the same Wi-Fi or hotspot. It needs Python 3; nobody else needs to install anything.

1. Download this repo (Code > Download ZIP) and unzip it.
2. In a terminal in that folder, run `python3 server.py`.
3. Everyone opens the "Others join at" address it prints, starting with `http://`, and joins with the 4-letter code.

When the page comes from `server.py`, the multiplayer games use that server instead of online rooms. A room holds up to
30 players and stays open if the host leaves.

On a recent Mac, if others can't connect, turn on your terminal app under
System Settings > Privacy & Security > Local Network, then restart the server.

### Summit Race

The race in Gene Dive Multiplayer and Exam Dive Multiplayer. Typing the answer climbs 300 ft, the key word 200 ft and
picking it 100 ft. The first to the peak wins. The host picks the peak:

- **1,000, 1,500 or 2,500 ft** stay on Earth. A miss drops you back to the start.
- **10,000 ft (space)** is the long one, with about 35 right answers or more. You leave Earth at 2,500 ft, then come the
  Moon (4,000), Mars (6,000) and Titan (8,000). A miss only drops you back to the start of the world you are in.

On one Wi-Fi, restart `server.py` after updating the game, or the space race won't be offered.

### How it fits together

| File | Job |
|---|---|
| `chapters.js` | Mixes several chapters into one set, for every game. |
| `modes/vs.js` | The multiplayer screens. Talks to a room through an adapter from `net.js`. |
| `net.js` | The adapters: `server.py` over HTTP, hosting in this browser, or joining another browser. |
| `engine.js` | The room rules for online play. A port of `server.py`: change the rules in both. |
| `server.py` | The room rules for play on one Wi-Fi. |

## Adding or editing questions

Each chapter is one file in `data/`, and so is each practice exam. The format is described in `data/SCHEMA.md`.

Inspired by the mechanics of farflung.game, Wordle and krillion.io. Not affiliated with any of them.
