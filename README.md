# The Resin Man Can

The website for The Resin Man Can's handmade resin art. It has a home page, a catalog, a search and a cart.

It doesn't take orders yet: see [Before taking orders](#before-taking-orders).

## See it on your computer

1. Install [Node.js](https://nodejs.org) 24 or newer.
2. Open a terminal in this folder and run `npm install`. You only need to do this once.
3. Run `npm run dev`, and open <http://localhost:5173> in your browser.

The page updates as soon as you save a file. Checkout makes a test order here: nothing is sent or charged.

## Change the pieces

The pieces and collections are in [src/data/collections.json](src/data/collections.json). Make a copy of the file before you change it.

**Mark a piece as sold:** find it by name, and change `"sold": false` to `"sold": true`. The catalog then shows it as sold, after the pieces that are still for sale. If the piece is also on the home page, [replace it there](#change-the-pieces-on-the-home-page).

**Change a price:** change the number after `"price"`. It is in US dollars, without the $ sign.

**Add a piece:**

1. Put its photo in `src/assets/optimized`. A square WebP of about 500 x 500 pixels with a clear background matches the others.
2. In `"pieces"`, copy another piece from `{` to `}`, with a comma between the two, and fill in the new one:

   ```json
   {
     "id": "red-fox-pyramid",
     "name": "Red Fox Pyramid",
     "price": 120,
     "sold": false,
     "thumb": "piece-red-fox.webp",
     "photo": null,
     "photoAlt": "A red fox in a clear resin pyramid",
     "size": "6 inches tall",
     "light": null,
     "about": "What makes this piece special."
   }
   ```

   - `id` must be different for every piece.
   - `thumb` is the name of the photo file.
   - `photoAlt` describes the photo for people who can't see it.
   - `photo` is a second, larger photo that only the home page uses.
   - Use `null` for a `photo`, `size` or `light` you don't have.

3. Add the new `id` to the `"pieces"` list of a collection. Without this, the page breaks when someone searches for the piece.

**Check your changes.** This finds a missing photo, a wrong `id`, a piece without a collection or a forgotten comma:

```
npx jest CatalogPage -t "data/collections.json"
```

To show the changes online, see [docs/going-live.md](docs/going-live.md).

### Change the pieces on the home page

The home page shows the pieces listed in [src/constants/products.js](src/constants/products.js). It doesn't check whether they are sold, so replace a piece there when it sells. A new one needs a larger `photo` with a clear background, about 800 pixels wide. The featured cards also need a short `description`.

## Change the texts

| What | Where |
| --- | --- |
| Email address and Instagram | [src/constants/contact.js](src/constants/contact.js) |
| About Jose | [src/app/pages/home/about.jsx](src/app/pages/home/about.jsx) |
| Care tips and kinds of light | [src/constants/careGuide.js](src/constants/careGuide.js) |
| Shipping and questions | [src/app/pages/catalogs/ShippingAndQuestions.jsx](src/app/pages/catalogs/ShippingAndQuestions.jsx) |
| Titles and descriptions in search results | [src/constants/pages.js](src/constants/pages.js) |
| Colors and text sizes | [src/theme/theme.css](src/theme/theme.css) |

## Before taking orders

- **Payment:** Checkout isn't connected to anything yet. On the live site it says it isn't working, and offers to order by email. [What a developer has to build](docs/catalog-page-todo.md#checkout-and-receipt-still-to-do)
- **Shipping and returns:** the site only says how to ask. [What to decide](docs/catalog-page-todo.md#shipping-still-to-decide)
- **Care tips:** they are general advice for epoxy resin. Check that they are right for yours.

## Put it online

Follow [docs/going-live.md](docs/going-live.md). It covers the demo that is online now, and then the live site with its own address.

## For developers

Built with React, Vite, Tailwind CSS and Redux Toolkit.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site while you work on it |
| `npm run build` | Writes the finished site to `dist`, with every page as HTML |
| `npm test` | Runs all tests |
| `npm run emulators` | Builds the site and runs it like Firebase does, at <http://localhost:5000> |
| `npm run test:hosting` | Checks the rules in `firebase.json` in the Firebase emulator, after a build |
| `npm run lint` | Checks the code for mistakes |

**Branches:** work on `dev`, and open a pull request to `main` when it is ready. `main` is what is online.

**Pipeline:** [ci-cd.yml](.github/workflows/ci-cd.yml) runs the lint check, all tests, the build and the hosting check on GitHub for `dev`, `main` and every pull request. When they pass on `main`, it also puts the site on Firebase, once GitHub [has access](docs/going-live.md#the-demo).

- Pages are in `src/app/pages`, shared parts in `src/components`, and tests in `src/test`.
- Some tests name today's pieces, prices and counts. They fail after a piece is sold, added or repriced, and need the new values.
- The fonts, DM Sans and Manuale, are free to use. Their licenses are in `public/fonts`.
