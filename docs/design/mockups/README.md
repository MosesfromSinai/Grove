# Canvas mockup sources

One `.dc.html` file per screen of the [Grove MVP design canvas](https://claude.ai/artifact/9gApUhQQWpkU2FWTU27K1d). They need the canvas runtime (`support.js`, not included), so read them as HTML with inline styles rather than opening them. Names, deals and times in them are placeholder data; copy the layout, never the data.

- `Main.dc.html`: Sign in → `/sign-in`
- `Map.dc.html`: Map (home) → `/map`
- `Deals.dc.html`: Deals feed → `/feed`
- `DealDetail.dc.html`: Deal detail → `/deals/<id>`
- `Scan.dc.html`: Scan to redeem → `/scan?deal=<id>`
- `Redeemed.dc.html`: Redeemed → `/scan` after a successful redeem (also `/pin`)
- `UsedToday.dc.html`: Already used today → `/scan` with `ALREADY_REDEEMED_TODAY`, and `/deals/<id>` when already redeemed
- `NoDeals.dc.html`: No deals at this spot → `/b/<qr_slug>` with no live deal
- `Profile.dc.html`: Profile → `/profile`
- `Notify.dc.html`: Turn on deal alerts → not built (push is a stretch goal)
- `BizOverview.dc.html`: Business overview → `/dashboard`
- `BizPostDeal.dc.html`: Post a deal → `/dashboard/deals/new`
- `BizMyDeals.dc.html`: My deals → `/dashboard/deals`
- `BizStats.dc.html`: Stats → `/dashboard/stats`
- `BizSticker.dc.html`: QR sticker and PIN → `/dashboard/settings`
