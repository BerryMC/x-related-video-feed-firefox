# Related Video Feed for X

A free browser extension that brings the X (Twitter) app's **"swipe up for more"** video feed to x.com on desktop.

On your phone, you can open a video and swipe up to get an endless feed of related videos.
The desktop site doesn't have that. This extension adds it: pick any video (for example one from
your Bookmarks), click **Related**, and you get a full-screen feed of related videos that you
scroll through one at a time.

It uses the same feed X's own apps use, so the recommendations come from X itself and are seeded
by the video you start from. It runs inside x.com with your existing login. Nothing is sent
anywhere except x.com.

> Unofficial. Not affiliated with or endorsed by X Corp. It relies on X's private web API,
> which can change at any time.

## Install (Firefox)

This is the Firefox port of the extension (the Chrome version lives in
[the original repo](https://github.com/THEYAKUZI/x-related-video-feed)).

1. Unzip **`x-related-video-feed-firefox.zip`** from the [latest release](../../releases/latest)
   (or clone this repo).
2. In Firefox, open `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on…** and pick the folder that contains `manifest.json`
   (or the `manifest.json` file itself).
4. The add-on loads right away. Reload any x.com tabs you already had open.

> Add-ons loaded from `about:debugging` are temporary and disappear when Firefox
> restarts — that's normal for development. For a permanent install you need a signed XPI
> (Mozilla's [self-distribution signing](https://addons.mozilla.org/en-US/developers/docs/publish/sign/)
> or an unlisted AMO listing).

> Publishing to AMO? Set `browser_specific_settings.gecko.id` in `manifest.json` to an id
> you control (the placeholder `xrf@theyakuzi.dev` is fine for local testing; the id is
> permanent once an add-on is published).

### Firefox porting notes

- `background.js` runs as a **non-persistent event page**: Firefox doesn't support the MV3
  `service_worker` background ([bug 1573659](https://bugzilla.mozilla.org/show_bug.cgi?id=1573659)),
  so the manifest declares `background.scripts`.
- Extension APIs are used via the **`browser` namespace** (Firefox's WebExtension API),
  not the `chrome` shim: `browser.action`, `browser.tabs`, `browser.storage`,
  `browser.runtime.onMessage`.
- The **`activeTab` permission is supported in Firefox**, so `tab.url` is readable in the
  toolbar-click handler after a click or the Alt+Shift+V shortcut — the "reload the stale
  tab, otherwise open bookmarks" fallback works the same as in Chrome.
- Content-script `fetch()` calls to `abs.twimg.com` (X's CDN, for the request-signing
  script) work because X's CDN sends `Access-Control-Allow-Origin: *`. In Firefox,
  content-script requests are treated as coming from the page's origin, so CORS applies
  exactly as it would for x.com itself.
- Firefox content scripts run in a separate JS realm: bare `TextEncoder` / `Uint8Array`
  intrinsics are content-realm, while `crypto` is the page's WebCrypto. Passing a
  content-realm typed array to it throws `Permission denied to access property
  "constructor"` ([bug 1681809](https://bugzilla.mozilla.org/show_bug.cgi?id=1681809)),
  so `src/xapi.js` builds the signature with the page realm's constructors
  (`window.TextEncoder`, `window.Uint8Array`).
- `strict_min_version` is set to `109.0` (first MV3-capable Firefox). Raise it if you want
  to require a newer Firefox.
- `data_collection_permissions.required: ["none"]` declares that the add-on collects or
  transmits no data (required by AMO for new Firefox add-ons since 2025-11-03). The
  built-in consent UI only exists in Firefox 140+ / Android 142+, so if you raise
  `strict_min_version` to 140/142, every install shows that UI instead.

## Use

- Every post with a video gets a blue **▶ Related** button next to like/bookmark.
  Click it to open the feed, starting with that video.
- Or open a video post and click the extension's toolbar icon (or press **Alt+Shift+V**).
- When X runs out of related videos, the feed automatically continues from the video you're
  watching, so it keeps going.

| Key | Action |
| --- | --- |
| ↓ / J / mouse wheel | Next video |
| ↑ / K | Previous video |
| Space / click | Pause / play |
| ← / → | Back / forward 5 seconds |
| M | Mute |
| L | Like |
| B | Bookmark (adds to your real X bookmarks) |
| S | **Similar**: restart the feed from the current video |
| O | Open the post in a new tab |
| A | Auto-next (play the next video when one ends) |
| F | Fullscreen |
| Esc | Close |

## Troubleshooting

- **"X refused the request (HTTP 404)"**: make sure you're logged in on x.com and reload the page.
  If it keeps happening on every video, X has probably changed its internal API. Please open an issue.
- **"No playable videos found"**: the post's video may have been deleted, or the account is private.
- **Sensitive videos missing**: in X, go to Settings → Privacy and safety → Content you see and
  turn on "Display media that may contain sensitive content".
- **Rate limit**: X limits how many requests an account can make. Wait a few minutes.

## How it works

- `src/xapi.js` calls X's internal `ImmersiveMedia` GraphQL endpoint, which X's own viewer uses
  for this feed. It signs requests the way x.com does (`x-client-transaction-id`). It also reads
  X's current API IDs and feature flags from X's own JavaScript at runtime, so it survives most
  routine changes on X's side.
- `src/player.js` + `src/player.css`: the full-screen player.
- `src/content.js`: adds the Related button to posts.
- `background.js`: toolbar icon / keyboard shortcut.

## Support the project

It's free and always will be. If it's useful to you and you want to say thanks, you can
[sponsor me on GitHub](https://github.com/sponsors/THEYAKUZI). Bug reports and ideas are welcome
too: [open an issue](../../issues).

## Privacy

Collects nothing. Everything happens between your browser and x.com. See [PRIVACY.md](PRIVACY.md).

## License

MIT. See [LICENSE](LICENSE). The request-signing code is adapted from
[x-client-transaction-id](https://github.com/Lqm1/x-client-transaction-id) (MIT). See
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
