# The Resin Man Can

The website for The Resin Man Can's handmade resin art. It has a home page, a catalog, a search and a cart.

It doesn't take orders yet: see [Before taking orders](#before-taking-orders).

## See it on your computer

1. Install [Node.js](https://nodejs.org) 24 or newer.
2. Open a terminal in this folder and run `npm install`. You only need to do this once.
3. Run `npm run dev`, and open <http://localhost:5173> in your browser.

The page updates as soon as you save a file. It shows the same pieces as the live site, from [the database](#change-the-pieces). Checkout makes a test order here: nothing is sent or charged.

## Change the pieces

The pieces and collections are in a database. Open [the inventory in the Firebase console](https://console.firebase.google.com/project/resinmancan/firestore/databases/-default-/data) with an account that can open the project. A change shows the next time someone opens or reloads the site, so you don't have to put the site online again.

**Mark a piece as sold:** under `pieces`, choose the piece and change `sold` to `true`. The catalog then shows it as sold, after the pieces that are still for sale. If the piece is also [on the home page or at the top of the catalog](#change-the-pieces-on-the-home-page), replace it there. Don't delete a sold piece, unless it should disappear from the catalog.

**Change a price or a text:** choose the piece, and change `price` or one of the texts. The price is a number in US dollars, without the $ sign.

**Add a piece:**

1. Put its photo in `src/assets/optimized`, and [put the site online](docs/going-live.md). A square WebP of about 500 x 500 pixels with a clear background matches the others.
2. Under `pieces`, add a document. Its id is a short name that no other piece has, such as `red-fox-pyramid`. Give it these fields:

   | Field | Type | Example |
   | --- | --- | --- |
   | `name` | string | Red Fox Pyramid |
   | `price` | number | 120 |
   | `sold` | boolean | false |
   | `photoAlt` | string | A red fox in a clear resin pyramid |
   | `thumb` | string | piece-red-fox.webp |
   | `about` | string | What makes this piece special. |
   | `size` | string | 6 inches tall |
   | `light` | string | Warm LED nightstand light, included |

   - The id becomes part of the piece's own address, `/catalogs/<collection>/<piece>`. Don't change it later, or links that people shared stop opening the piece.
   - `photoAlt` describes the photo for people who can't see it.
   - `thumb` is the name of the photo file. Without one, the piece shows an icon.
   - Leave out `size` or `light` if you don't know it.

3. Under `collections`, choose a collection and add the new id to its `pieces` list. Until then, the site doesn't show the piece.

**If a change doesn't show,** check the types in the table. A piece needs the first four fields. With a mistake in one of them, the site keeps showing the piece as it was, and leaves out a new one.

### Bring the file up to date

[src/data/collections.json](src/data/collections.json) is a copy of the database that is built into the site. A page starts with it until the database answers, about half a second, and search engines read it. If the database can't be reached, visitors see the copy.

Before you put a new version of the site online, bring the copy up to date:

```
npm run inventory:download
```

Then check it. This finds a missing photo, a wrong id or a piece without a collection:

```
npx jest CatalogPage -t "data/collections.json"
```

To show the changes online, see [docs/going-live.md](docs/going-live.md).

### Change the pieces on the home page

The home page shows the pieces listed in [src/constants/products.js](src/constants/products.js), in the cards and in the carousel. A featured piece that is sold says so, so replace it there when it sells. A new one needs a larger `photo` with a clear background, about 800 pixels wide. The featured cards also need a short `description`.

The large photo at the top of the home page and of the catalog has a piece in front of it: the cheetah pyramid and the crystal elephant. To show another one, change the photo, its description and its size in [home/Hero.jsx](src/app/pages/home/Hero.jsx) or [catalogs/Hero.jsx](src/app/pages/catalogs/Hero.jsx). The photo needs a clear background, with nothing under the piece.

## Change the texts

| What | Where |
| --- | --- |
| Email address and Instagram | [src/constants/contact.js](src/constants/contact.js) |
| About Jose | [src/app/pages/home/about.jsx](src/app/pages/home/about.jsx) |
| Care tips and kinds of light | [src/constants/careGuide.js](src/constants/careGuide.js) |
| What shipping costs, in the cart and the catalog | [src/constants/shipping.js](src/constants/shipping.js) |
| Shipping and questions | [src/app/pages/catalogs/ShippingAndQuestions.jsx](src/app/pages/catalogs/ShippingAndQuestions.jsx) |
| Titles and descriptions in search results | [src/constants/pages.js](src/constants/pages.js) |
| Colors and text sizes | [src/theme/theme.css](src/theme/theme.css) |

## Before taking orders

- **Payment:** Checkout isn't connected to anything yet. On the live site it says it isn't working, and offers to order by email. [What a developer has to build](docs/catalog-page-todo.md#checkout-and-receipt-still-to-do)
- **Shipping and returns:** the site only says how to ask. Once the price is known, put it in [src/constants/shipping.js](src/constants/shipping.js), and the cart and the catalog both show it. [What else to decide](docs/catalog-page-todo.md#shipping-still-to-decide)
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
| `npm run test:firestore` | Checks the [inventory database](docs/inventory.md) and its rules in the Firebase emulator. Needs Java 25 or newer |
| `npm run inventory:download` | Brings `src/data/collections.json` up to date with the inventory database |
| `npm run inventory:upload` | Fills an empty inventory database with the pieces in `src/data/collections.json` |
| `npm run lint` | Checks the code for mistakes |

**Branches:** work on `dev`, and open a pull request to `main` when it is ready. `main` is what is online.

**Pipeline:** [ci-cd.yml](.github/workflows/ci-cd.yml) runs the lint check, all tests, the build and the hosting check on GitHub for `dev`, `main` and every pull request. When they pass on `main`, it also puts the site on Firebase, once GitHub [has access](docs/going-live.md#the-demo).

- Pages are in `src/app/pages`, shared parts in `src/components`, and tests in `src/test`.
- Some tests name today's pieces, prices and counts. They fail after a piece is sold, added or repriced, and need the new values.
- The fonts, DM Sans and Manuale, are free to use. Their licenses are in `public/fonts`.
