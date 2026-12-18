<h1 align="center">Kowshik’s Picks</h1>

<p align="center">
  A personal guide to buying tech and home essentials on Amazon India, by Kowshik Mukkara.
</p>

<p align="center">
  <a href="https://imwatchingyou007.github.io/kowshiks-picks/"><strong>Visit the live site ↗</strong></a>
  &nbsp; · &nbsp;
  <a href="https://imwatchingyou007.github.io/kowshiks-picks/#top-picks">Top picks</a>
  &nbsp; · &nbsp;
  <a href="https://imwatchingyou007.github.io/kowshiks-picks/#blog">Buying guides</a>
  &nbsp; · &nbsp;
  <a href="https://imwatchingyou007.github.io/kowshiks-picks/#about">How we pick</a>
</p>

<a href="https://imwatchingyou007.github.io/kowshiks-picks/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/preview-dark.png">
    <img src=".github/preview-light.png" width="100%" alt="Kowshik’s Picks homepage with interactive product previews, live search and category filters">
  </picture>
</a>

## What makes a pick worth it?

For each product, I explain who it suits, what I’d pay in rupees and which drawback might change my mind. The **Buy under** amount is my target price. Follow the Amazon link for the current offer.

Try searching for **wireless**. Select **Laptops** to narrow the list, then open **Quick View** to compare the trade-offs, key specs and rating source. Use the bookmark to save a pick in your browser.

## Run it locally

Open [`index.html`](index.html) in a browser, or serve the repository with Python 3.

```sh
python -m http.server 8000
```

Visit [localhost:8000](http://localhost:8000). Press <kbd>/</kbd> to search and <kbd>Esc</kbd> to close a preview.

## Inside the project

| File | What it does |
| --- | --- |
| [`index.html`](index.html) | Holds the product cards, affiliate links, review details and buying guides. |
| [`styles.css`](styles.css) | Defines the responsive layouts, light and dark themes, and reduced-motion styles. |
| [`script.js`](script.js) | Handles search, filters, sorting, saved picks, Quick View, structured data and EmailJS forms. |
| [`static.yml`](.github/workflows/static.yml) | Publishes the static site to GitHub Pages on pushes to `main`. |

---

As an Amazon Associate, I earn from qualifying purchases.
