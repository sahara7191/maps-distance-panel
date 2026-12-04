# Maps Distance Panel

A lightweight browser-console tool that turns Google Maps search results into a **distance-sorted list** measured from an origin point you choose, and copies it as CSV for your spreadsheet.

No installation, no extension, no API key. Paste one script into your browser's DevTools Console while on Google Maps, and a floating panel lists every loaded result with its distance, street address, and phone number. One click copies the whole list as CSV, ready to paste into a spreadsheet or report.

Built for OSINT and field-research workflows where you need to answer questions like *"what facilities of type X exist within N miles of this location, and how far is each one?"*, without scrolling through Maps and measuring each place by hand.

---

## Features

- **Fixed origin point:** set the origin from any searched address, or paste exact `lat, lon` coordinates.
- **Distance sorting:** results are ordered nearest-first, measured as straight-line distance from the origin.
- **Radius filter:** set the radius (for example 30 or 50 miles) and only results inside it are shown.
- **Extracted details:** facility name, street address, and phone number when the result card shows them.
- **One-click copy as CSV:** copies `Name, Distance (mi), Address, Phone` to the clipboard, ready to paste into a spreadsheet.
- **Clickable results:** each row opens the place in a new tab.
- **Multi-category workflow:** the origin persists across searches, so you can search one category, then another, and click **Rescan** each time.
- **Draggable and collapsible panel:** move it out of the way or shrink it to its header bar.
- **Zero footprint:** runs only in the current tab, makes no network requests, and stores nothing.

---

## Use cases

- **OSINT and geolocation research:** inventory facilities (medical, government, commercial) around a point of interest.
- **Due diligence and site assessment:** map services near a property or address.
- **Canvassing and field reports:** build distance-ranked provider lists, for example urgent care or diagnostic imaging within 30 miles of an address.
- **Verification:** quickly cross-check which businesses Google lists near a given location.

---

## Quick start

1. Open [Google Maps](https://www.google.com/maps) in a Chromium-based browser (Chrome, Edge, Brave).
2. **Set the origin:** search the exact address you want to measure from so Maps pins it.
3. Press **F12** (or right-click → *Inspect*) and open the **Console** tab.
4. Paste the contents of [`maps-distance-panel.js`](maps-distance-panel.js) and press **Enter**.
   - The first time you paste code, Chrome may ask you to type `allow pasting`. This is a standard browser safeguard.
5. In the panel, click **Set origin ⟵ map** and leave the prompt blank to use the pinned address (or paste `lat, lon`).
6. Search for a category in Maps (for example `urgent care`) and **scroll the results list** to load more places.
7. Click **Rescan**. The panel lists the results within your radius, sorted by distance.
8. Click **Copy CSV** and paste into your spreadsheet.

To search another category, collapse the panel (**–**), run the new search, scroll, expand the panel (**+**), and click **Rescan**. Your origin and radius stay set until you reload the page.

---

## How it works

| Step | Method |
|---|---|
| Origin | Read from the Maps URL (`!3d<lat>!4d<lon>` for a pinned place, otherwise the `@<lat>,<lon>` map center), or entered manually |
| Result coordinates | Parsed from each result's `/maps/place/` link |
| Distance | Haversine (great-circle) formula, in miles |
| Name | The result link's `aria-label` |
| Address and phone | Heuristic parsing of the result card text (street-suffix and phone-number patterns) |

Everything is computed locally in the page. The script does not call any external service.

---

## Limitations

- **Straight-line distance, not driving distance.** Road distance is always equal or longer. The Maps page's security policy blocks calls to outside routing services, so driving distance can't be computed from inside the page. For reports that need road miles, verify the key results with Google Directions.
- **Only loaded results are counted.** Google Maps loads results as you scroll, so scroll the list before clicking **Rescan**.
- **Street address only.** The results list shows only the street line. The full `City, ST ZIP` appears on each place's detail page (open it from the panel link).
- **Heuristic parsing.** Address and phone extraction depend on how Google renders result cards. Occasional blanks are expected, and a Google UI change may require updating the patterns in `cardText` / `pickAddr`.
- **Data completeness follows Google Maps.** The tool shows what Google lists. It doesn't discover places Google doesn't have.

---

## Responsible use

This tool only reads information that Google Maps already displays in your own browser session. You are still responsible for how you use it:

- Use it for **lawful research** on **businesses and public places**. Do not use it to locate, track, or profile private individuals.
- Follow the [Google Maps Terms of Service](https://www.google.com/help/terms_maps/) and your organization's acceptable-use policies. This is a manual, user-driven helper, not a bulk scraper, and it should not be automated or modified into one.
- **Verify before you rely on it.** Treat the output as a research lead and confirm critical details (addresses, distances, current status) before using them in official reports.

---

## Roadmap ideas

- [ ] Bookmarklet version (one-click launch)
- [ ] Download CSV as a file (in addition to copying)
- [ ] GeoJSON / KML output for mapping tools (QGIS, Google Earth)
- [ ] Configurable units (mi/km)
- [ ] Category tagging (for example urgent care vs. imaging) in the CSV

Contributions and issue reports are welcome. If a Google Maps UI change breaks parsing, please open an issue with a description (and a screenshot) of the result card.

---

## Disclaimer

This project is not affiliated with, endorsed by, or sponsored by Google. "Google Maps" is a trademark of Google LLC. The software is provided "as is", without warranty of any kind.

## License

MIT — see [LICENSE](LICENSE).
