# The inventory database

A Firestore database for the pieces and collections, in the `resinmancan` Firebase project. To change a piece, see [Change the pieces](../README.md#change-the-pieces).

## How the site uses it

- A page starts with the copy in `src/data/collections.json`, and shows the database's version as soon as it answers. It asks once, when someone opens or reloads the site.
- The site keeps showing the copy when the database can't be reached, is empty, or the free reads for the day are used up. Opening the site takes about 40 reads, and 50,000 a day are free.
- A piece or collection with a missing or wrong field is shown as it is in the copy. If it isn't in the copy, it is left out. See `src/utils/inventory.js`.

## What is in it

Every piece is one of a kind, so there are no quantities. A piece is for sale or sold.

**`pieces`**: one document for each piece, named after its id, such as `the-happy-frog`.

| Field | Type | What it is |
| --- | --- | --- |
| `name` | text | The name on the site |
| `price` | number | In US dollars |
| `sold` | true or false | Whether it is sold |
| `about` | text | What makes the piece special |
| `size`, `light` | text or null | Null when it isn't known |
| `thumb`, `photo` | text or null | Names of photos in `src/assets/optimized` |
| `photoAlt` | text | Describes the photo for people who can't see it |
| `description` | text | Only for the featured pieces on the home page |

**`collections`**: one document for each collection.

| Field | Type | What it is |
| --- | --- | --- |
| `name`, `description` | text | The texts on the site |
| `group` | text | The filter button it belongs to: `garden`, `pyramids`, `ocean` or `marble` |
| `photo`, `photoAlt` | text | Its photo, and a description of it |
| `pieces` | list | The ids of its pieces, in order. A piece can be in more than one collection |
| `order` | number | Its place on the page, from 0 |

## Who can change it

Everyone can read the pieces and collections. Nobody can change them from a browser. Changes are made in the Firebase console, or later by a server. The rules are in `firestore.rules`, and everything they don't name is closed.

## Set it up in another project

This is already done for `resinmancan`, where the database is in `nam5` (United States). For a new Firebase project, put its name in `.firebaserc` and in `INVENTORY_URL` in `src/store/constants.js`, and then do this once:

1. In the Firebase console, open Firestore Database and create a database. The location can't be changed later.
2. Run `npx firebase deploy --only firestore:rules`. The pipeline on GitHub doesn't do this: it only puts the site online.
3. Run `npm run inventory:upload`. It needs the [Google Cloud CLI](https://cloud.google.com/sdk/docs/install), signed in with an account that can open the project. It adds everything or nothing, and never changes pieces that are already there.

## Change the rules

Edit `firestore.rules`, run `npm run test:firestore`, and then `npx firebase deploy --only firestore:rules`.

## Test it on your computer

`npm run test:firestore` fills a test database, and checks the pieces and the rules. It doesn't touch the real one. It needs Java 25 or newer.
