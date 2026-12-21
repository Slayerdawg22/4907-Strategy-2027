# 4907 Strategy (2027)

Mobile-first FRC match scouting, EPA strategy, and double-elimination playoff bracket web app for **Team 4907 (Thunderstamps)** — built for instant offline arena use on iPhone & desktop via GitHub Pages.

## Features

- **Multi-Season & Multi-Competition Switcher (2025–2027+):** Automatically discovers Team 4907 competitions from **Statbotics v3** and **The Blue Alliance (TBA) v3**, with verified offline snapshots ready out of the box.
- **Qualification Match Scout:** Alliance EPA projections, Auto / Teleop / Endgame phase edges, calibrated win probabilities, strategy tags, and per-match tactical notes.
- **Double-Elimination Playoffs Tracker:** Live 8-alliance upper/lower bracket (`M1`–`M13` + Best-of-3 Finals), *"You Are Here"* status tracking, and hypothetical *"What-If"* matchup scouting against potential upcoming alliances.
- **Team Profiles & Touch-Scrubbable EPA History:** Season and career chronological EPA progression charts plus auto-saving pit/stand scouting notes.
- **Full Offline Arena PWA:** Service Worker (`sw.js`), Web App Manifest (`manifest.webmanifest`), iOS Home Screen icons, local Tailwind bundle, and JSON Export/Import for sharing scouting notes across devices.

## Installing on iPhone (iOS Safari)

1. Open the deployed GitHub Pages site in **Safari**.
2. Tap **Share** → **Add to Home Screen**.
3. *(Optional)* In the **Setup** tab, paste a free [The Blue Alliance Read API Key](https://www.thebluealliance.com/account) (`X-TBA-Auth-Key`, saved locally on your device only) and toggle **60s Auto-Refresh** on competition mornings for instant qualification & playoff schedule drops.
