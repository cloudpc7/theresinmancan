# Catalog page: sections to add

Each one gets its accessibility labels and Jest tests before the next one starts.

- [x] **Custom pieces**: an invitation to ask for a pyramid, sphere, window or coaster by email.
- [x] **Care and lighting**: the kinds of light, and how to look after a piece. Still to confirm:
  - How the lights are powered (plug, USB or batteries). The section doesn't say yet.
  - That the care advice suits the resin you use. It is general advice for epoxy resin, from ArtResin's care pages.
  - Which light, if any, comes with the 11 pieces that don't list one. 3 of them are for sale: Gargantuan Industrial
    Bulb Lotus, Green Turtle over Turquoise Waters, The Happy Frog.
- [x] **Shipping and questions**: for now it only says how to ask, with the email address and Instagram. The shipping
  answers are still open: see the list below.

## Next, in this order

These can be built with what is already in `src/data/collections.json`.

- [x] **Available now**: every piece for sale in one place, as a filter beside "All catalogs". Today that is 13 of the 31.
- [ ] **Sold gallery**: the 18 sold pieces, to show the range of past work.

## Later, once the facts are in

- [ ] **Customer reviews**
  - Real quotes from buyers, with the name to show and their OK to use it

## Shipping: still to decide

The section makes no promise about any of these until they are settled. There is no written
shipping or refund policy to copy from yet.

- [ ] **Where**: which countries or states pieces ship to, and whether local pickup is possible
- [ ] **Cost**: who pays, a flat price or by size and place, and any free shipping. A flat price or a range goes in
  `src/constants/shipping.js`. The cart and "Shipping and questions" then both show it.
- [ ] **Sent within**: how many days after the order a finished piece is sent
- [ ] **Arrives within**: the carrier, the usual delivery time, and whether there is tracking or insurance
- [ ] **Broken on arrival**: refund or repair, how soon to report it, and whether a photo is needed
- [ ] **Returns**: allowed or not, for how many days, and who pays to send it back
- [ ] **Custom pieces**: whether the same shipping and returns rules apply to them
- [ ] **Abroad**: who pays import fees, if pieces ship outside the country

Once they are settled:

- Put the answers in `src/app/pages/catalogs/ShippingAndQuestions.jsx` and in Figma.
- Change the test "makes no promise about the cost, the time or returns" in `src/test/ShippingAndQuestions.test.js`.
- Check the Figma screens that already say something about shipping, before the site goes live:
  - Cart: "Shipping and taxes added at checkout."
  - Order confirmation: a $12.00 shipping line, "Packed with care", and "We'll email your tracking details as soon as it
    ships."

## Checkout and receipt: still to do

The Checkout button and the receipt are built from the design, but there is no backend or payment yet:

- While developing (`npm run dev`), Checkout makes a test order, numbered `#TEST`. Nothing is sent or charged.
- On the live site it sends `{ productIds }` to `POST /api/orders/create`. Until that answers, it says that checkout isn't
  working and offers to order by email.

For the backend:

- [ ] **Payment**: take it before answering, because the receipt says "Total paid".
- [ ] **Answer**: `orderId`, `createdAt`, `productIds`, `subtotal`, `shipping`, `tax` and `total`, in dollars. See
  `makeTestOrder` in `src/utils/orders.js`. The receipt leaves out shipping and tax when they are missing.
- [ ] **Prices**: work them out on the server from the product ids, and refuse pieces that are already sold.
- [ ] **Sold**: mark the pieces as sold in [the inventory](inventory.md), so nobody else can order them.
- [ ] **Email and address**: nothing asks the buyer for these yet, and the design has no screen for it.
  Left for later on purpose (2026-12-29): the front end comes first.

Before the site goes live, these lines on the receipt (`src/app/pages/cart/OrderReceipt.jsx`) have to be true:

- [ ] "Your receipt is on its way to your email."
- [ ] "We'll email your tracking details as soon as it ships."

On the cart page:

- [ ] **"Shipping and taxes added at checkout."** is in the design but not on the site, until the shipping points above are
  settled. The email address is there in its place. Then change the test "makes no promise about shipping or taxes" in
  `src/test/CartPage.test.js`.
