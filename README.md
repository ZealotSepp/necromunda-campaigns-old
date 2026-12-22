# Necromunda campaigns

A free fan site. Stats come from Munda Manager's public campaign feed.

| File | What it is |
|---|---|
| `site.json` | Campaigns, dates, announcements, player time zones, menus. **You'll edit this one most.** |
| `rules.json` | The text of Campaign Rules and Narrative Events |
| `index.html` | The site's design and code |
| `data.json` | A starter copy of the stats, shown only until live ones load |
| `collect.mjs` | Collects stats from Munda Manager, following its limits |
| `update-stats.yml` | The 15-minute schedule. Its text goes in `.github/workflows/update-stats.yml` |
| `banner.jpg` | The banner picture |
| `manifest.json`, `sw.js`, `icon-*.png` | Make the site installable and keep a copy for offline use |

To edit on GitHub: open the file, click the pencil, make the change, click **Commit changes**. The site updates in a minute or two.

## Turn on automatic stats (once)

1. Open `update-stats.yml` and copy all of its text.
2. Go to **Add file**, then **Create new file**. Type this exactly as the name, slashes included: `.github/workflows/update-stats.yml`
3. Paste the text and click **Commit changes**.
4. Open the **Actions** tab, choose **Update stats**, then **Run workflow**. A green tick means it worked.

After that it runs about every 15 minutes. Each run asks for every campaign once, and only fetches the rosters of gangs that changed, fought in the last day, or haven't been checked for a day. The results are saved in a separate `stats` branch, which you never need to touch.

GitHub switches the schedule off if the repository goes 60 days without activity. To restart it, open **Actions**, **Update stats**, and turn it back on.

## Common edits in site.json

**Start a campaign's countdown.** Set `start` to a date in quotes. It means midnight UTC-5.

    "start": "2027-01-04"

**Change the list deadline.** Edit `listsDue`. The countdown runs to the end of that day, UTC-5, then switches to the start of Cycle 1.

**Extend a cycle.** Add an `ends` line under that campaign. Later cycles move with it.

    "ends": { "Cycle 2": "2027-02-05" },

**Change how long Downtime is.** Edit `downtimeDays` under `schedule`.

**Link or add a campaign.** `mundamanagerId` is the last part of the campaign's Munda Manager address, in quotes. To add another campaign, copy a whole `{ ... }` block, put a comma between the blocks, and give it its own `slug` (lowercase, no spaces) and `colour`.

**Post an announcement.** Leave out `campaign` to show it everywhere.

    "news": [
      { "date": "2027-01-04", "text": "Cycle 1 begins.", "campaign": "dust-falls" }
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
