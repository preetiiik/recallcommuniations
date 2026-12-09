# Recall Communications: website redesign

A static site with no build step: `index.html`, `styles.css`, `main.js` and `assets/`.

## Deploy to Netlify
Drag this whole folder onto the Netlify deploy page for the site, or replace the existing site's files with these.

## What's new in this version
- **New hero.** "The complete / mobile store." in huge type with the phone rising between the two lines. Products and info cards orbit the phone in 3D (they slow down when you hover and speed up when you scroll). There's an animated light beam, a rotating colour aura, an outlined second line with a light sweep, and the title splits apart as you scroll.
- **Sell & buy used section.** A Sell / Buy switch. Sell: pick brand, model, condition, age and accessories, and a WhatsApp message is filled in for a quote. Buy: a budget slider, brand and must-have choices, and a WhatsApp message asking what's in stock.
- **More animation.** Section headings rise word by word. Photos reveal with a wipe. Product cards fly in and skew with scroll speed, and their photos have parallax. The marquee changes speed and direction as you scroll. Reviews animate in word by word.
- **Phone layout.** A bottom quick-action bar (Call · Sell/Buy · Directions), repair services as photo tiles, category chips you can swipe, and stacked form buttons.

## What's on the page
- Intro animation of the RC mark, then a dark hero: the headline rises word by word, signal rings pulse out from the phone, the phone tilts with the mouse, and info chips float around it.
- A live "Open now / Closed" badge worked out in store time (IST) from the real hours. Today's row is highlighted in the hours table.
- A tilted cobalt marquee of categories.
- Products: on laptops the section pins and the 8 product cards slide sideways as you scroll. On phones and tablets it's a swipe rail. Cards have a cursor spotlight and the product lifts on hover.
- Repairs: the six services are a big list. The photo on the right cross-fades to whichever service is active (on hover or on scroll). On phones each service opens with its own photo.
- A bento of features (tilts on hover) with an animated charging battery.
- About section in cobalt: a parallax photo and count-up stats.
- A reviews carousel, an FAQ accordion (one open at a time), and a Visit section with a map, directions and click-to-call.
- The footer "RECALL" wordmark fills with colour as you scroll. A custom cursor and magnetic buttons on desktop. A floating call button on phones. A full-screen animated menu on mobile.
- All motion switches off for visitors who have "reduce motion" turned on.

## Still to supply
- **WhatsApp.** The sell and buy buttons open WhatsApp to +91 83642 66074. Confirm that number is on WhatsApp, or change `WA` at the top of `main.js`.
- **Pre-owned checks.** The Buy panel says battery health is shown, IMEI and ownership are verified, and the screen, cameras, speakers and charging are tested. Confirm the store actually does these.
- **Email address.** The old site showed a placeholder (`hello@yourstore.com`), so it was left out. Add the real one in the footer "Contact" column and the FAQ.
- **Brand partner logos.** These were missing from the old deployment. Send them and they can be added as a logo strip.
- **Reviews.** Only the two reviews from the old site are used. Check that "4.8 · 2,688 reviews" matches the store's live Google rating.
"# recallcommuniations" 
