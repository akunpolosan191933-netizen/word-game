# Letter Loop — A Word Chain Game

Letter Loop is an original shiritori-style word chain game with a twist. Players type words that start with the last letter of the previous word. Every 3rd word must contain a bonus letter. The Echo Bonus doubles your score when a word both starts AND ends with the required letter (e.g., previous ends in E, you play "eagle" or "elite"). Score = word length + chain bonus (+1 per existing word). 90-second rounds, 3 lives. Invalid words (not in list, wrong start letter, missing bonus letter) cost a life. The game includes 400+ embedded words across four themes: Animals, Food, Space, Everyday.

## Controls
- **Keyboard**: Type your word, press **Enter** to submit
- **Mouse**: Click buttons (Start, How to Play, Play Again)

## How to Run
Serve the `game/` directory with any static server:
```bash
npx serve game/
# or
python3 -m http.server -d game/
```
Then open `http://localhost:3000` (or the port shown) in desktop Chrome.

## make.fun Badges
[![make.fun](https://make.fun/badge/competition/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun](https://make.fun/badge/entry/akunpolosan191933-netizen/word-game)](https://github.com/akunpolosan191933-netizen/word-game)
[![make.fun](https://make.fun/badge/account/crisp-ibis-50)](https://make.fun/u/crisp-ibis-50)
