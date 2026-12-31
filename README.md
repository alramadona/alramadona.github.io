# Aditya Lia Ramadona, Ph.D. — Academic Website

Source repository for [alramadona.github.io](https://alramadona.github.io/), the personal academic and open-research website of **Aditya Lia Ramadona, Ph.D.**, Lecturer and Researcher at the Department of Health Behaviour, Environment, and Social Medicine (HBES), Faculty of Medicine, Public Health, and Nursing (FK-KMK), Universitas Gadjah Mada (UGM), Yogyakarta, Indonesia.

## Architecture

Built as a fast, zero-dependency static site for GitHub Pages:

- `index.html` — Semantic HTML5, OpenGraph & Twitter cards, Schema.org `Person` JSON-LD, accessible landmarks, and skip-to-content navigation.
- `assets/styles.css` — Modern editorial academic stylesheet with light/dark theme support (`prefers-color-scheme` + `localStorage`), responsive layout (`360px` to desktop), focus-visible keyboard rings, and print styles.
- `assets/app.js` — Vanilla JavaScript for theme switching, accessible mobile navigation drawer, active section scroll-spy, interactive publication filtering/search, one-click Citation & BibTeX copying, and open-source repository filtering.
- `assets/favicon.svg` — Minimalist geometric `AR` monogram favicon.
- `robots.txt` & `sitemap.xml` — Search engine crawl and sitemap metadata.

## Local Preview

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in a browser.

## License

Licensed under the GNU General Public License v3.0. See [`LICENSE`](LICENSE).
