# Putting the site online

## The demo

The demo is on Firebase Hosting, at <https://resinmancan.web.app>. Search engines are asked not to list it, so it doesn't compete with the current store. A link to it shows its title and description in chats, but no picture. The picture needs the site's own address.

**From GitHub:** every change that reaches the `main` branch goes online by itself, once all checks pass. For this, GitHub needs access to the Firebase project, through two variables under Settings, Secrets and variables, Actions, Variables: `FIREBASE_DEPLOYER` and `FIREBASE_IDENTITY_PROVIDER`. Without them, the pipeline only runs the checks.

**From your computer:**

1. Run `npx firebase login`, and sign in with an account that can open the `resinmancan` project.
2. Run `npm run emulators`, and look at the site at <http://localhost:5000>. This is how Firebase will show it.
3. Run `npx firebase deploy --only hosting`.

## The live site

1. Buy or choose the address, and add it in the Firebase console under Hosting, Add custom domain. Firebase shows what to set at the company you bought it from.
2. On GitHub, go to Settings, Secrets and variables, Actions, Variables. Add `VITE_SITE_URL` with the address, for example `https://example.com`.
3. Go to Actions, CI/CD, Run workflow, and run it on `main`.
4. Add the site to Google Search Console and submit `sitemap.xml`.
5. Paste the address into a chat, and check that the picture, title and description show.

`VITE_SITE_URL` switches these on: the sitemap, each page's full address, the share picture, the shop's details for search engines, and permission to list the site. The cart and the "Page not found" page always stay out of search results.

## With other hosting

1. Copy `.env.example` to a new file called `.env`, and put the address after `VITE_SITE_URL=`. Leave it empty for a demo.
2. Run `npm run build`, and upload the `dist` folder.

The hosting has to:

- Show `404.html`, with status 404, for an address that doesn't exist. Most hosting does this by itself.
- Not send every address to `index.html`. Many guides for React sites tell you to do that, but here each page has its own file.

## When something changes

- Titles and descriptions are in `src/constants/pages.js`. A new page needs an entry there too.
- The security rules in `firebase.json` only let the site load its own files and [the inventory](inventory.md). Anything else from another address, such as analytics or a payment form, has to be added to `Content-Security-Policy` there first.
- The share picture is `public/share.jpg` (1200 x 630), and the icon in the browser tab is `public/favicon.svg`.
- Visitors see changes to the pieces right away, but search engines may only read what was built into the pages. Now and then, run `npm run inventory:download` and put the site online again.
