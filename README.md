# Mini Games

Small games to play in the browser, at [minigames.irmahs.dev](https://minigames.irmahs.dev).

## Games

**Wheel of Fortune.** Make a wheel, fill it in and spin it. When it stops, it beeps and a popup names the slice it landed on.

Each tab is one of your wheels. A first visit opens two:

| Wheel | Starts with |
| --- | --- |
| Names | Four empty slots to type names into |
| Death | Asteroid impact, Supervolcano, Black smoke, Megaquake, Tsunami, Ice age, Solar flare, Plague, Drought, Wildfire, Flood |

**+ New wheel** adds another, up to eight, each with its own name and 2 to 16 slices. **Clear** empties the open wheel to four blank slots; **Reset** puts it back to how it started.

**Super Tic-Tac-Toe.** Nine games of tic-tac-toe, one on each planet, laid out as a tic-tac-toe board of their own. Pink 🌸 starts and Purple 🔮 follows. The square you take sends the other player to the planet in the same place; if that planet is already conquered or full, they may play on any planet. Three in a row on a planet conquers it, and three conquered planets in a row win the game. Two ways to play:

- **Same screen**: two people on one device. The game in progress is saved in the browser, so a reload picks it up where it stopped.
- **Online**: for anyone signed in to their irmahs.dev account. **Play online** puts you in a queue, and the first two people in it play each other in a room of their own; Pink is picked at random. If nobody moves for five minutes, the player whose turn it was loses. Nobody else turning up for five minutes ends the search. A reload or a dropped connection puts you back in your game.

Every online game counts on the **leaderboard**, which anyone can see, signed in or not:

| Result | Points |
| --- | --- |
| Win | 1 per square you placed, 5 per planet you claimed, and 25 for the victory |
| Draw | Your squares and planets, with no bonus |
| Defeat | −25, and nothing you placed counts; letting the clock run out on your turn is a defeat |

Nobody's total drops below 0. Players appear as first name and the initials of the names after it, "Irma H." or, with two last names, "Irma HS.".

**Ouk Chaktrang.** Cambodian chess, as [PyChess](https://www.pychess.org/variants/cambodian) plays it: the Khun (king), the Neang (lady), two Koul (generals), two Seh (horses), two Tuk (boats) and eight Trey (fish), with the Khun's one leap, the Neang's first double step, Trey flipped on the sixth rank, and the counting rules. Tap a piece to see where it can go, tap a square and tap it again to play there, or drag the piece; a square turns red when your piece could be taken there, and a capture crunches. Two sets of pieces: Matcha, and Yeak vs Tevada. Three ways to play: against the bot (easy, medium or hard, in your browser), on one screen, or online with the same queue as Super Tic-Tac-Toe. Online games count on its own leaderboard: each capture is worth its piece (Tuk 5, Seh 3, Koul 3, Neang or flipped Trey 2, Trey 1), a win adds 30, and a defeat takes 25 off but you keep your captures.

**Moved to Realms.** The Book of Shadows, Booster Potion (now Potion Brewing) and Spell Creator moved to [Realms](https://realms.irmahs.dev) on 2026-11-16, in its Book of Shadows. Their old addresses here (`/book-of-shadows`, `/booster-potion`, `/spell-creator`) send visitors to the same page there (`src/moved.tsx`); the Book of Shadows' address carries the visitor's saved book along in the address's fragment (`#book=…`, never sent to a server), which Realms keeps when its own book is still blank. The recipe books were copied across by Realms' `scripts/import-potions.sh`; their tables here were dropped on 2026-11-17.

**Moved to the landing page.** The Festival Calendar moved to [irmahs.dev](https://irmahs.dev) the same day, into the slot beside the apps (irmahs-labs/landing-page). Its old address here, `/festival-calendar`, sends visitors there. Calendars picked here stay in this site's browser storage and don't carry over.

**Magic 8 Ball** (`/magic-8-ball`). Ask a yes-or-no question and shake. On a phone, shake the phone itself (an iPhone asks once for motion access); anywhere, flick the ball with a finger or the mouse, or press **Shake the ball**. The ball is drawn in 3D: drag it to turn it and look at it from any side. Shaken, it tumbles, rolls its window up to you, and the die floats up with one of the classic twenty answers. It came over from the Book of Shadows on Realms.

**Scales** (`/scales`). Do re mi around the world: 70 scales from 22 countries and regions, Cambodia, China, Iran and Uganda among them, each country with its variations. Pick penta, hexa, hepta or octa to list only the scales of five, six, seven or eight notes. There is one piano, with its notes on a staff above the keys. Press **Play the scale**, or a key, and the notes leave the staff, then float up to their lines one by one as they sound; a moment after the last, they are all back. **Add a scale to compare** puts a second staff over the same piano, and every key then plays both scales' notes at once, each scale in a voice of its own. Western major's eight notes are the reference: ♭, ½♭ (a quarter tone) or ♯ says where a scale sits a note lower or higher, a number how far in cents when no sign is exact, and a note it leaves out keeps its place, crossed out. Play by tapping the keys or with a computer's number keys. Turn on **Record** and what you play is written down, rhythm included (up to 64 notes), to hear again on any scale. Fourteen old tunes are there to try too, among them Arirang, Greensleeves, Sarika Keo, Lamma Bada, Suliram and Auld Lang Syne, and one press puts the scale a tune is sung on back on the piano. The sound is made in the browser, with no sound file.

**Rage Room** (`/rage-room`). A 3D room to wreck, seen from above: drag to rotate, right-drag to pan, scroll or pinch to zoom, and use **Reset view** to come back. Start in the kitchen or choose the living room, bedroom, dining room, corporate office, museum, computer store, pottery atelier or grocery store. With bare hands, open the fridge or a storage cabinet in each room to find more objects. Take plates from a stack in the kitchen, dining room or pottery atelier. Grab one and fling it at a wall, or tap it, then tap where it should go: a wall, or another object, and both can break. What breaks depends on what it is made of and how hard it hits. Thrown hard, it smashes on the spot. Dropped or tossed gently, small objects rebound first, according to their material: metal can bounce twice, and balls and watermelons roll before breaking. The rubber duck just bounces. Or take a weapon from the bar at the bottom of the room and tap things with it: a hammer, a baseball bat that sends them flying, a frying pan that scorches surfaces and sends up a puff of smoke, and an axe that cuts even the rubber duck. Hit a chair or table leg to detach it. Break a second leg to collapse the frame. An axe tears upholstery on the first hit and knocks the piece loose on the next. Shelves, counters, beds and appliances come apart too. Breaking storage releases its contents. Hold the pan against a flammable object for about two seconds to light it. On the keyboard, hold Space on a target. Fire spreads to nearby flammable items. Keep holding for about six seconds to set the entire room on fire. Electronics, the electric stove and the refrigerator can explode even after breaking. Each device blasts nearby objects and furniture once per reset. Larger devices cause wider blasts. Reduced motion disables the shake and flash. The weapons are flat 2D drawings, on purpose. Everything works from the keyboard as well. **Reset room** puts everything back, **New delivery** brings a fresh mix of the objects that fit that room, in new places. The first color swatch sets the primary color and the second sets the secondary color. Both update the walls, floor, furniture, appliances, objects and background as you play. Each picker offers six colors for the current site theme and four shared neutrals. Light and dark selections stay separate for each room during play. Breaking a window pulls the room into a black hole and brings it back in new colors. Three.js and the physics load when you enter the room, and only the models and sounds of the objects in it are fetched. The original sound pack and 112 object models were made with Astra. The fire loop and the black hole’s three-note wobble were made with Sound.

**Compose Your Ramen** (`/compose-your-ramen`). Choose one broth, one tare (seasoning), one noodle style and one aroma oil. Each has ten options. Add or remove any of 46 toppings, grouped into meat, seafood, eggs, vegetables, mushrooms, seaweed and extras. Each broth has a Japanese name and a description in English or French. In **Free play**, serve your creation to see its name and recipe, or let **Surprise me** put a bowl together. In **Orders**, match five orders with one more topping each time. If you miss, the game lists what to change so you can fix the same bowl. A perfect shift takes five bowls. Select the bowl, spoon, chopsticks or placemat below the picture to change its colour and pattern. Pick one of six colours or mix your own. The swatches show eight traditional Japanese motifs inspired by washi paper, from seigaiha waves to sakura blossoms. The first swatch leaves the piece plain. Your colours and patterns are kept in the browser for next time. Switching modes keeps both recipes until you leave the game.

**Quizzes.** Personality quizzes, each at its own address under `/quizzes`. The first is **What type of witch are you?**: thirty-two questions, six answers each, about everyday life, and eight witches you can be in daily life, not only when casting spells: adventure, chaos, green, hearth, hedge, kitchen, love and tinkering. Each answer gives 2 points to the witch it describes best, and some give 1 to another it also fits. Every witch is worth 55 points over all the answers, and never twice in one question, so each has the same chance. The witch with the most points is yours; on a tie, the first alphabetically by its English name. When the top three witches are within a point of each other, no witch is clearly ahead and you are the **Eclectic witch**, a bit of everything. The result shows a pie of your mix, biggest first: up to eight slices, the rest folded into "Others", with a legend that names every witch and its share. Take it again as often as you like; the last result is kept in the browser and shown when you come back. **Which Barbie character are you?** asks twenty questions about the Barbies of three eras of the animated films, and you pick which eras to play with first (any one, two or all three; the choice is kept in the browser). _Old school_ is the twenty named heroines Barbie plays from 2001 to 2015, from Clara in _Barbie in the Nutcracker_ to Courtney in _Barbie in Rock ’n Royals_: one result per character, and only the blonde Barbie's role when a film has two leads. _Barbie as herself_ is the twelve films and series where she is Barbie Roberts, from _A Fashion Fairytale_ (2010) to _Princess Adventure_ (2020), one result each. _Barbie and Brooklyn_ is Barbie "Malibu" Roberts and Barbie "Brooklyn" Roberts, from _Big City, Big Dreams_ (2021) on. Played on its own, that era asks twelve questions of its own about moments across their films, each answer leaning to Malibu or to Brooklyn, and the result is your split between them (say 57% Brooklyn, 43% Malibu), or "Half Malibu, half Brooklyn" on a tie. Only the chosen eras' results can come out, and an answer that counts for none of them is not shown. No result is named twice in a question, and each result's score is its share of the most it could score, so results of different eras compare fairly.

## The sticky board

Under the games, the hub has a **sticky board**: anyone signed in to their irmahs.dev account can stick a note on it, in lemon, matcha, strawberry, taro, blue or white, for everyone to read. Notes are up to 200 characters and never show who wrote them. Each comes down a day after it went up, and the server deletes it, with who wrote it, within the hour after. Everyone can have 5 notes up at a time.

On a wide screen the notes hang in the empty margins either side of the games, starting in columns against them, newest first; on a narrower window or a phone they sit on a corkboard under the games instead. Anyone can drag them about, within the margins or on the corkboard: with the mouse, by the tape on top on a touch screen, or with the arrow keys on the tape. Where you put the notes is kept in your browser (`localStorage`), so only you see your arrangement. Anyone signed in can give a note a thumbs up or down, one each per note, which they can change or take back; everyone sees the counts, never who voted.

Mini Games admins can take a note down before then. An admin is anyone the account service lets into Alma Housila: its `alma-housila` list in the `APP_ACCESS` secret (in irmahs-labs/auth) is reused, so the secret needs nothing new. The server asks the account service's `GET /api/access/alma-housila` with the visitor's cookie, and only a yes counts. Adding someone to Alma Housila makes them a Mini Games admin too.

## Where things are kept

The Wheel of Fortune, the same-screen game, the scales and tune picked in Scales, the tableware in Compose Your Ramen and the quizzes' last results keep everything in the browser's `localStorage`, until the visitor deletes it or clears their site data. Online games, the leaderboard and the sticky board live on the server, and so does a signed-in visitor's witch quiz result, so it can show on their Book of Shadows on [Realms](https://realms.irmahs.dev); they can take it off from the quiz's result. The life partner and Barbie quizzes' results never leave the browser.

## Develop

```sh
npm install
npm run dev       # http://localhost:5173: the games, and the same-screen game
npm test
npm run build     # the site in dist/, the server in dist-server/
```

Online play needs the server, its database and the account service as well (Node 22+ and Docker):

```sh
cp .env.example .env
npm run db:up     # Postgres on localhost:5434, migrations applied
npm run dev:api   # the server on :3002; Vite forwards /api and /ws to it
```

and [irmahs-labs/auth](https://github.com/irmahs-labs/auth) running on `localhost:3001` (its README says how), so there is someone to sign in as. `TEST_DATABASE_URL=postgres://minigames@localhost:5434/minigames npm test` also runs the leaderboard's and the sticky board's database tests, which are skipped otherwise. The local database has no password: it only answers this machine. One made before it went passwordless still asks for one; `npm run db:reset` rebuilds it.

The server (`server/`) is [Hono](https://hono.dev/) on Node. It serves the built site, `/api/me`, `/api/leaderboard`, `/api/quizzes/:slug/result` (a quiz result kept on an account, for Realms), `/api/board`, `/api/board/notes` and `/api/board/notes/:id/vote` (the sticky board), and `/ws`, the WebSocket online games are played over. It learns who a socket belongs to from the shared irmahs.dev sign-in cookie, by asking the account service, and refuses sockets from any other site. The queue and the games in progress are kept in memory, so a deploy ends the games being played; finished games and totals go in its own Postgres database (`db/migrations/`, applied by [dbmate](https://github.com/amacneil/dbmate)). The rules in `src/games/super-tic-tac-toe/rules.ts` are the same code in the browser and on the server, which checks every move.

## Deploy

Merging to `main` deploys. The workflow SSHes to the irmahs.dev server and resets `/srv/minigames` to `main`; there, with `compose.prod.yaml`, Postgres starts, pending migrations run, and the site is rebuilt and started. It joins the shared `proxy` network as `minigames`, where it also reaches the account service as `auth:3001`. Caddy in [irmahs-labs/proxy](https://github.com/irmahs-labs/proxy) serves it at minigames.irmahs.dev, WebSockets included.

Secrets (Settings → Secrets and variables → Actions):

| Secret | What |
| --- | --- |
| `DEPLOY_SSH_KEY`, `DEPLOY_KNOWN_HOSTS`, `DEPLOY_HOST` | Organization level, shared with the other repos |
| `MINIGAMES_POSTGRES_PASSWORD` | The database's password (the leaderboard and the sticky board), `openssl rand -base64 32`. Read only when the database is first created |

### First setup (one time)

1. Cloudflare: `A` and `AAAA` records for `minigames` pointing at the server, **DNS only**.
2. On the server, as the admin user: `sudo mkdir /srv/minigames && sudo chown deploy:deploy /srv/minigames`.
3. Merge the `minigames.irmahs.dev` block in irmahs-labs/proxy's `caddy/Caddyfile`.
4. Add the `MINIGAMES_POSTGRES_PASSWORD` secret above.
5. Merge here; the deploy clones the repo into `/srv/minigames` and starts the database and the site.

## License

MIT
