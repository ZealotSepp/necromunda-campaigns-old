# TTS Underhive Campaigns

A free fan site. Stats come from Munda Manager's public campaign feed.

| File | What it is |
|---|---|
| `site.json` | Campaigns, dates, announcements, player time zones, menus. **You'll edit this one most.** |
| `maps.json` | Where each territory sits on a campaign's map |
| `rules.json` | The text of Campaign Rules, Narrative Events and the Tools Guide, plus the keyword list |
| `index.html` | The site's design and code |
| `data.json` | A starter copy of the stats, shown only until live ones load |
| `record.html`, `history.json` | The cycle recorder and the stats it has saved |
| `LICENSE.txt` | MIT License for the site's code. Necromunda and its names belong to Games Workshop and aren't covered by it |
| `banner.png` | The banner picture. It is see-through ink, so each page shows it in its own colour |
| `card.png` | The picture shown when the link is shared, on Discord for example. The words beside it are at the top of `index.html` |
| `manifest.json`, `sw.js`, `icon-*.png` | Make the site installable and keep a copy for offline use |

To edit on GitHub: open the file, click the pencil, make the change, click **Commit changes**. The site updates in a minute or two.

## How stats update

When someone opens the site, their browser asks Munda Manager for the campaign numbers, then keeps the answer for 30 minutes before asking again. On the Gangers page it asks only for the gang they pick. A visitor never sends more than 9 requests a minute; Munda Manager's limit is 10. To change the wait, edit `refreshMinutes` in `site.json`.

## Common edits in site.json

**Set a campaign's dates.** `start` is the day Cycle 1 begins, at midnight UTC-5. `listsDue` runs to the end of that day; the sign-up link disappears when it passes. Status, countdown and Schedule all follow these two.

**Pick up a campaign part-way.** Use `now` instead of `start`. Everything before that phase counts as complete:

    "now": { "phase": "Downtime", "ends": "2027-01-03" }

**Set Deaths/Retired by hand.** Add `"gone": 9` to a campaign. Without it, the site counts killed and retired gangers from the rosters.

**Add a campaign's Vox Channel button.** Paste its Discord channel link between the quotes of that campaign's `"vox": ""`. The button says Sign up until the list deadline passes, then turns into Vox Channel by itself. It stays greyed out until there is a link, and links can go in early.

**Rules page.** The tiles are the `rules` list in `site.json`: `label`, `note`, `url`, and an optional `icon`. When a new FAQ comes out, change its `url` and `note` there.

**Territory map.** `maps.json` holds each campaign's layout: for every hex its column, its row, and the first 8 characters of the territory's Munda Manager id. Names, owners and colours come from the live stats, so the map keeps itself up to date. A campaign with no layout shows no map, and a territory missing from the layout is named under the map.

**Campaign Start** in a campaign's top bar is the day lists are due, or the first day of Cycle 1 if there is no list deadline.

**When a campaign ends.** After its last cycle it says INACTIVE. `archiveAfterDays` (14) days later it leaves the top bar and moves to the Campaign Archive on the main page. This happens by itself.

**Recording a cycle (Arbitrator).** Open `record.html` at the end of your site's address. When a cycle has ended, press the button, wait, download `history.json`, and upload it over the one on GitHub. Nothing on the site links to this page, but anyone with the address can open it. They can only download a copy for themselves; the site changes only when you upload.

**Cycle changes.** The Gangs page reads `history.json` and shows what each gang gained or lost since the recording before. Nothing to set up: upload the new `history.json` after recording a cycle and it appears. A cycle that was never recorded is skipped, and the page says which one it is comparing with.

**Memorial.** Lists everyone killed or retired, from the recordings in `history.json` and any newer rosters. It fills itself in. The bar that opens it stays hidden until there is somebody to list. A ganger deleted before a recording was made can't be listed, only counted with `gone`. "By Cycle 3" means no earlier recording exists to say exactly when.

**My gang.** On the Gangers page, a player can press "This is my gang" to highlight it across that campaign, and press it again to undo that. Linked gangs also show at the top of the home page: one per campaign, three at most. It is saved only on their device. To turn it off for a campaign, add `"myGang": false` to it.

**Post-Cycle column.** The wording is under `schedule` › `postCycle` in `site.json`: `default` covers every phase without its own line. `note` is the line under the table. `"postCycle": true` on a campaign shows the column.

**Rules and sign-ups per campaign.** `books` lists which rules a campaign shows, and `"signup": true` adds the sign-up link. A campaign can have its own version of a rulebook: give that book an `id` in `rules.json` and list the id in `books`. Post-Rebellion does this with `pr-campaign-rules` and `pr-narrative-events`. `blurb` on a book is the line at the top of its contents page.

**Show a button in the guide.** In `rules.json`, write `[[Save]]` to make the word look like a button. `[[edit:Edit]]`, `[[swords:...]]`, `[[book:...]]` and `[[dots:...]]` add an icon. `**words**` makes them bold, and `[words](#tools-guide-post-cycles)` links to another page of the site (use the part of its address after the `#`, sign included).

**The guide's drawn menus.** These are the `screens` blocks in `rules.json`. The words, and the step numbers (`n`), can be edited there.

**Number a list.** Lists in `rules.json` have no numbers. Add `"num": true` beside a list's `ol` to number it, for steps that must be done in order.

**Add a keyword.** In `rules.json`, add a line to `keywords`: `{ "term": "Frenzy", "kind": "Condition", "match": ["Frenzy"] }`. `match` lists the exact spellings to mark.

**Extend a cycle.** Add an `ends` line under that campaign. Later cycles move with it.

    "ends": { "Cycle 2": "2027-02-05" },

**Change how long Downtime is.** Edit `downtimeDays` under `schedule`.

**Link or add a campaign.** `mundamanagerId` is the last part of the campaign's Munda Manager address, in quotes. To add another campaign, copy a whole `{ ... }` block, put a comma between the blocks, and give it its own `slug` (lowercase, no spaces) and `colour`.

**Post an announcement.** Leave out `campaign` to show it everywhere.

    "news": [
      { "date": "2027-01-04", "text": "Cycle 1 begins.", "campaign": "vigil" }
    ],

**Set player time zones.** Use Munda Manager usernames.

    "players": {
      "joercoll": { "timezone": "UTC-5" },
      "another-player": { "timezone": "UTC+8" }
    }

To show something different in one campaign, give that campaign its own list. It wins over the one above.

    "timezones": { "joercoll": "AM", "another-player": "AUS" }

**If the site says "The campaigns did not load"**, there's probably a missing comma or quote in `site.json`. Paste the file into jsonlint.com to find it, or undo the change from the file's History on GitHub.

## Installing it on a phone

- **iPhone or iPad:** open the site in Safari, tap Share, then **Add to Home Screen**.
- **Android:** open it in Chrome, tap the three-dot menu, then **Add to Home screen** or **Install app**.

Open it once while online. After that the rules, events and last-loaded stats work without a signal.

## New versions of the site

`index.html` and `sw.js` both carry a release number. When the one on GitHub is higher than the one a visitor has, their saved copy is replaced and the page reloads once by itself. Always upload those two files together. Edits to `site.json` and `rules.json` don't need any of this: they show on the next page load.
