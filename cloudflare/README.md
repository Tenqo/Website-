# Cloudflare Worker source

`_worker.js` is the active Cloudflare Pages Worker. Put it at the root of the Pages upload package next to the HTML pages and `assets/` folder.

The previous standalone contact-only Worker is in `archive/` for reference and is not used by this Pages site. Only the Pages Worker should be included in its upload package.

Set `STEAM_API_KEY` and `RESEND_API_KEY` through Cloudflare Worker secrets. Bind the `CONTACT_RATE_LIMIT` KV namespace to enable server-side contact throttling. Never copy secret values into these files.
