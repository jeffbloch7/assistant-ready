# Draft: "Apps I've built" card for Glad We Prepared

Not on the live page yet. Adding this card to `index.html` would link to `/prepared/`
and make the hidden section easy to find, so add it only when Jeff wants Glad We Prepared public.

To use it:
1. Move `docs/drafts/glad-we-prepared.jpg` to `images/apps/glad-we-prepared.jpg`.
2. Paste this inside `<div class="app-grid">` in `index.html` (for example, after the AJ's card).

```html
          <article class="app-card" data-for="personal">
            <div class="app-shot"><img src="images/apps/glad-we-prepared.jpg" width="1280" height="720" alt="Glad We Prepared home page: the headline Someday you'll be glad you prepared, with buttons to find your level and play the scenario game" loading="lazy"></div>
            <div class="app-meta"><h3>Glad We Prepared</h3><span class="badge badge-live">Live website</span></div>
            <p>Calm, simple steps to get ready for outages, money hiccups and AI scams.</p>
            <details class="more"><summary>More</summary><p>A free preparedness guide that rates advice from FEMA, the Red Cross and independent experts on a simple five-level ladder, with family check-in tools, AI-era safety tips and a printable checklist. No accounts, no data collected.</p><p><a href="prepared/">Open Glad We Prepared</a></p></details>
          </article>
```
