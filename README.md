# TTS Underhive Campaigns

A free fan site. Stats come from Munda Manager's public campaign feed.

| File | What it is |
|---|---|
| `site.json` | Campaigns, dates, announcements, player time zones, menus. **You'll edit this one most.** |
| `rules.json` | The text of Campaign Rules, Narrative Events and the Tools Guide, plus the keyword list |
| `index.html` | The site's design and code |
| `data.json` | A starter copy of the stats, shown only until live ones load |
| `record.html`, `history.json` | The cycle recorder and the stats it has saved |
| `banner.png` | The banner picture. It is see-through ink, so each page shows it in its own colour |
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

**When a campaign ends.** After its last cycle it says INACTIVE. `archiveAfterDays` (14) days later it leaves the top bar and moves to the Campaign Archive on the main page. This happens by itself.

**Recording a cycle (Arbitrator).** Open `record.html` at the end of your site's address. When a cycle has ended, press the button, wait, download `history.json`, and upload it over the one on GitHub. Nothing on the site links to this page, but anyone with the address can open it. They can only download a copy for themselves; the site changes only when you upload.

**Post-Cycle column.** The wording is under `schedule` › `postCycle` in `site.json`: `default` covers every phase without its own line. `note` is the line under the table. `"postCycle": true` on a campaign shows the column.

**Rules and sign-ups per campaign.** `books` lists which rules a campaign shows, and `"signup": true` adds the sign-up link.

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

**If the site says "The campaigns did not load"**, there's probably a missing comma or quote in `site.json`. Paste the file into jsonlint.com to find it, or undo the change from the file's History on GitHub.

## Installing it on a phone

- **iPhone or iPad:** open the site in Safari, tap Share, then **Add to Home Screen**.
- **Android:** open it in Chrome, tap the three-dot menu, then **Add to Home screen** or **Install app**.

Open it once while online. After that the rules, events and last-loaded stats work without a signal.

## New versions of the site

`index.html` and `sw.js` both carry a release number. When the one on GitHub is higher than the one a visitor has, their saved copy is replaced and the page reloads once by itself. Always upload those two files together. Edits to `site.json` and `rules.json` don't need any of this: they show on the next page load.
