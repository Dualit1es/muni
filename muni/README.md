# MUNI Coffee website

Open `index.html` in a browser (or run `python3 -m http.server` in this folder and visit http://localhost:8000).

## Pages
index (home) · menu · basket (basket + checkout) · rewards · sign-in (sign in + create account) · account · our-story

Your desktop and mobile exports are now one responsive page each.

## Files
- `css/style.css`  all styling. Change colours, rounding and fonts in the `:root` block at the top.
- `js/app.js`      all behaviour: menu data and filters, drink customizer, basket, promo codes (MUNI10, WELCOME), checkout, sign-in, rewards, dark mode and larger text.

## Edit your menu
Open `js/app.js`, find `PRODUCTS`, and change names, prices and dietary tags.
To use a real photo, add `img: 'images/your-photo.jpg'` to a product.

## Accessibility built in
Skip link, keyboard-friendly everything, visible focus rings, labelled forms with plain-language errors,
44px tap targets, dark mode, a larger-text switch, and reduced-motion support.

## Before taking real orders
Sign-in, orders and payment are saved in the browser only, so the whole flow can be clicked through.
Replace the spots marked `BACKEND` in `js/app.js` with real API calls and a payment provider.
Never collect real card numbers without one.
