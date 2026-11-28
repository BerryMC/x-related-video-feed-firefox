// Toolbar icon (or Alt+Shift+V): open the feed for the post you're looking at.
// Firefox: the background is a non-persistent event page (manifest "scripts", not
// "service_worker"), and the WebExtension APIs live on `browser`.
browser.action.onClicked.addListener(async (tab) => {
  if (!tab || tab.id == null) return;
  try {
    await browser.tabs.sendMessage(tab.id, { type: 'xrf-open-from-page' });
  } catch {
    // activeTab (granted by the click/shortcut) makes tab.url readable here.
    if (/^https:\/\/(www\.)?x\.com\//.test(tab.url || '')) {
      // The tab was open before the extension was installed: reload so the script loads.
      browser.tabs.reload(tab.id);
    } else {
      browser.tabs.create({ url: 'https://x.com/i/bookmarks' });
    }
  }
});
