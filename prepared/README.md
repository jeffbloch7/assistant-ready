# Glad We Prepared (draft)

A hidden, self-contained section of assistantready.com at `/prepared/`.

- Not linked from any AssistantReady page, and `noindex, nofollow` keeps it out of search results.
- Everything it needs is in this folder (`index.html`, `app.js`, `prepared.css`, `icon.svg`), with relative links only.
- To move it to its own domain (e.g. gladweprepared.com): copy this folder's files to the root of the new site, remove the `robots` noindex line when ready to launch, and delete the folder here.
- Visitor progress (XP, collected tips, badges) is saved in the visitor's own browser (localStorage). Nothing is sent anywhere.
- Page markup is in `index.html` inside `<template id="gwp-template">`. The content and behavior (levels, tips, panel answers, scenarios) are in the `Component` class in `app.js`.
- Works offline: the Inter font is bundled in `fonts/` (SIL Open Font License, see `fonts/OFL.txt`), and the page loads nothing from other sites. Opening `index.html` straight from a USB drive works. Source links on tip cards still need the internet.
- Each level has a tick-off checklist with a Print button; the print view shows only the checklist.
- **AI or not AI** (`ai.html`, `ai.js`, `ai-levels.js`, `ai.css`): a 10-level guide to the AI debate, linked from the "AI or not AI" button in the main header. All words and sources live in `ai-levels.js`; `ai.js` only draws the pages. Each level is its own address (`ai.html#level-3`), plus `#cheat-sheet` (printable). The "where do you stand" answers are saved only in the visitor's browser. Facts checked December 2026; re-check the regulation summary in Level 10 every few months.
