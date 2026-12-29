# Putting the site online

## The demo

The demo is at <https://cloudpc7.github.io/theresinmancan/>. Every change that reaches the `main` branch goes there by itself, once all checks pass. That takes a few minutes, and you can follow it under Actions on GitHub.

Search engines are asked not to list the demo, so it doesn't compete with the current store. A link to it shows its title and description in chats, but no picture. The picture needs the site's own address.

## The live site

1. Buy or choose the address, and enter it on GitHub under Settings, Pages, Custom domain. GitHub shows what to set at the company you bought it from.
2. Go to Settings, Secrets and variables, Actions, Variables. Add `VITE_SITE_URL` with the address, for example `https://example.com`.
3. Go to Actions, CI/CD, Run workflow, and run it on `main`.
4. Add the site to Google Search Console and submit `sitemap.xml`.
5. Paste the address into a chat, and check that the picture, title and description show.

`VITE_SITE_URL` switches these on: the sitemap, each page's full address, the share picture, the shop's details for search engines, and permission to list the site. The cart and the "Page not found" page always stay out of search results.

## With other hosting

1. Copy `.env.example` to a new file called `.env`, and put the address after `VITE_SITE_URL=`. Leave it empty for a demo.
2. Run `npm run build`, and upload the `dist` folder.

The hosting has to:

- Show `404.html`, with status 404, for an address that doesn't exist. Most hosting does this by itself.
- Not send every address to `index.html`. Many guides for React sites tell you to do that, but here each page has its own file. On Firebase, it is the `"source": "**"` rewrite in `firebase.json`.

## When something changes

- Titles and descriptions are in `src/constants/pages.js`. A new page needs an entry there too.
- The share picture is `public/share.jpg` (1200 x 630), and the icon in the browser tab is `public/favicon.svg`.
- The text in the built pages is from the moment of the build. Once the collections come from a database, build again after changing them, so search engines see the new ones too.
