# Weekline · Project Skotia

A scheduling and work-log demo for a three-person engineering team. It runs in one browser tab, uses fictional records and clears edits on reload. No account, package installation or network connection is needed for the demo.

## Try it

Download [demo.html](./demo.html) using GitHub’s **Download raw file** button, then open it in a browser. The file includes the UI, scheduling logic, sample data and styles.

1. Select **Find time**. Alex, Jamie and Riley are available from 9 AM to noon on Monday, with Alex busy from 10 to 11. A 60-minute meeting fits at 9 or 11 AM.
2. Choose a start and save the meeting. Switch profiles using the top-right button. Accept as Jamie, then as Riley. The meeting becomes confirmed.
3. In **Work log**, record a 60-minute session. **Progress** now shows 13 hours instead of 12 for the sample week. Try a different period or filter to one person.
4. Choose **Reset demo** to restore the starting data.

The team edition uses Cloudflare Workers and SQLite-backed Durable Objects. This demo uses an in-memory store and a fixed sample week in March 2027. It omits sign-in, uploading personal calendars, cross-device sync and access to the team service. The public files contain no private team records.

## Code and tests

- [engine.js](./engine.js) contains the interval and reporting logic. The standalone file embeds the same engine so it can run offline.
- [tests.mjs](./tests.mjs) exercises availability, meeting responses, reporting periods and date boundaries. From this directory, run `node --test tests.mjs` using Node.js 24.
- [index.html](./index.html), [skotia.css](./skotia.css) and [skotia.js](./skotia.js) form the portfolio case study. To preview it, serve the portfolio root with a local static web server and open `/projects/skotia/`.
