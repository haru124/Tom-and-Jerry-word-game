# Tom and Jerry Word Game

Guess the computer's hidden 4-letter word (no repeated letters). After each guess you learn how many **Toms** (right letter, right spot) and **Jerries** (right letter, wrong spot) you have. Pick Beginner (15 lives), Intermediate (10) or Expert (5).

Runs in any browser (laptop or phone). Login with Google saves your wins, games, win percentage and winning streak. Online 2-player mode is planned next.

## Quick start
1. Open `dist/index.html` after building (see below), or deploy for free (see `docs/SETUP.md`).
2. Without Supabase settings the game works in **guest mode** (no login, no saved stats).

## Folder map
| Folder / file | What it is |
|---|---|
| `core/game.js` | Game rules only (scoring, lives, win/lose). No screen or network code, so it can be reused in an Android app. |
| `data/words.json` | Answer words: 1,094 common 4-letter words, none with repeated letters. |
| `services/` | Everything that talks to the outside world: `config.js` (your Supabase keys), `backend.js`, `auth.js` (Google login), `stats.js` (wins, streaks, leaderboard). |
| `db/schema.sql` | Database tables and safety rules. Run once in Supabase. |
| `ui/` | `index.template.html`, `styles.css`, `app.js` (screens and buttons). |
| `public/images/` | The five pictures (webp). |
| `tools/build.py` | Bundles everything into one file: `dist/index.html`. |
| `tests/core.test.js` | Tests for the rules. Run: `node tests/core.test.js` |
| `docs/SETUP.md` | Step-by-step: Supabase, Google login, free hosting. |
| `.github/workflows/deploy.yml` | Auto-deploys to GitHub Pages on every push. |
| `PROGRESS.md` | What is done and what is next. |

## Build
```
python3 tools/build.py      # creates dist/index.html
node tests/core.test.js     # optional: run the rules tests
```

## Common edits
- Font: `--font` in `ui/styles.css` (the `.ch` class removes Caveat's slant).
- Lives per level: `LIVES` in `core/game.js`.
- Words: edit `data/words.json` (keep 4 letters, no repeats).

## Notes
- The pictures show Tom and Jerry, which are copyrighted characters. Keep the repo private, or replace the pictures, before sharing it widely.
- Stats are saved by the browser calling a database function, so a determined player could fake a result. Fine for friends; Session 3 moves this to server-checked games.
