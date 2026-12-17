<p align="center"><img src="ninebolt-logo-clear.png" alt="Ninebolt Studios" width="420"></p>
<h3 align="center">Games with a jolt ⚡</h3>
<p align="center">Free games you can play right in your browser, on iPhone, iPad, Android and PC.</p>

<p align="center"><b>🌐 <a href="https://ninebolt-studios.github.io/Ninebolt-Studios-Website/">ninebolt-studios.github.io/Ninebolt-Studios-Website</a></b></p>

## 🎮 Our games

| | Game | Play | Code |
|---|---|---|---|
| <img src="ashfall-icon.png" width="48"> | **Ashfall**: tactical arena shooter. 5v5 online, Duels, co-op Zombies, Battle Royale-lite, Prop Hunt, weekly seasons | [▶ Play](https://ninebolt-studios.github.io/Ashfall/) | [Repo](https://github.com/Ninebolt-Studios/Ashfall) |
| <img src="si-icon.png" width="48"> | **Send It**: freestyle skiing. Corks, flips, grabs and rails, Slopestyle Jam, Big Air, Game of SEND and online jams. https://ninebolt-studios.github.io/Send-It-/ |
| <img src="fs-icon.png" width="48"> | **Four Square Smash**: first-person four square. Bounce, aim with your eyes, smash, climb to King. Bots or 8 friends online | [▶ Play](https://ninebolt-studios.github.io/4-square-smash/) | [Repo](https://github.com/Ninebolt-Studios/4-square-smash) |
| <img src="ki-icon.png" width="48"> | **Knockout Isles**: 20-player party brawler. Punch and dash rivals off crumbling floating islands, online rooms + bots | [▶ Play](https://ninebolt-studios.github.io/Knockout-Isles/) | [Repo](https://github.com/Ninebolt-Studios/Knockout-Isles) |
| <img src="boltrush-icon.png" width="48"> | **Boltrush**: arcade racer. Online races for up to 8 players, 7 adaptive rivals, drift combos, ⚡ items, ramps, tutorial | [▶ Play](https://ninebolt-studios.github.io/Boltrush/) | [Repo](https://github.com/Ninebolt-Studios/Boltrush) |

One ☁️ account works in every Ninebolt game, and the site shows your profile + leaderboards.

## 📰 Site updates
| Date | What changed |
|---|---|
| Dec 17, 2026 | 🏅 **Profile badges & achievements:** sign in and your profile now shows 8 Ninebolt badges earned across every game (Explorer, Winner, Legend, Collector, Completionist, Dedicated, Christmas 2026, New Year 2027), every in-game achievement from Boltrush, Knockout Isles, Four Square Smash and Send It with progress bars, and your playtime per game. Also fixed the footer links running off the screen on phones |
| Dec 17, 2026 | 🎄 Christmas event banner (shows Dec 14 – Jan 2), a 👥 "one friend code for every game" note, and refreshed game cards: Boltrush online races + Jungle Ruins, Knockout Isles Moon Base, Four Square Beach Boardwalk, Send It Aurora Peak, quick chat |

## 🛠️ About this repo
The studio website, hosted free on GitHub Pages (Settings → Pages → main / root).

- `js/site.js`: builds the game cards, app buttons, stats and footer from one `GAMES` list (add a game = add one entry)
- `js/updates.js`: the **Latest updates** feed, pulled live from each game's GitHub repo
- `js/sparks.js`: the animated lightning + ember background in the hero
- `css/site.css`: all the styling
- `index.html`: the page layout
- `tools/release.py`: Python release helper (checks the JavaScript and bumps version stamps)

## 🔒 Database rules (leaderboards + anti-cheat)
`firestore.rules` holds the rules for the shared Ninebolt Firebase database. They let every game's leaderboard work (Ashfall, Boltrush, Knockout Isles, Four Square Smash, Send It), keep everyone's saves private, and block fake leaderboard rows (impossible numbers, huge jumps in one save, other people's rows, junk fields).
To apply them: Firebase console → **Firestore Database** → **Rules** → paste the whole file → **Publish**.
