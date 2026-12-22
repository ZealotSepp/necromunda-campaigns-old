# Necromunda campaigns

A free fan site. Stats come from Munda Manager's public campaign feed.

| File | What it is |
|---|---|
| `site.json` | Campaigns, dates, announcements, player time zones, menus. **You'll edit this one most.** |
| `rules.json` | The text of Campaign Rules and Narrative Events |
| `index.html` | The site's design and code |
| `data.json` | A saved copy of the stats, shown only if Munda Manager can't be reached |
| `banner.jpg` | The banner picture |

To edit on GitHub: open the file, click the pencil, make the change, click **Commit changes**. The site updates in a minute or two.

## Common edits in site.json

**Start a campaign's countdown.** Change `"start": null` to a date in quotes. It means midnight UTC-5.

    "start": "2027-01-04"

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
