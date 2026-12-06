# Coco Brew — Oasis Infobyte Level 1 · Task 1 (Landing Page)

A responsive, multi-page specialty cafe and coconut-roastery website for **Coco Brew**, built strictly with **HTML5 and CSS3** (zero JavaScript).

## Oasis Infobyte Task 1 Checklist

- [x] **Sticky Navigation Bar:** Sticky header with brand emblem, 5 navigation links (`Home`, `Menu`, `Services`, `About`, `Contact`), primary CTA (`Visit the Bar`), and a pure-CSS mobile drawer toggle.
- [x] **Hero Section:** Editorial headline, subheadline, primary/secondary CTA buttons, key daily facts, and bespoke hero photography.
- [x] **Distinct Content Sections:** Signature Pours showcase, Roastery & Atmosphere split, Regulars' Testimonials, and a dark Visit & Catering CTA band.
- [x] **Additional Brand Pages:**
  - `index.html` — Main landing page
  - `catalog.html` — Menu & Roastery Catalog with **pure-CSS category filtering**
  - `services.html` — Mobile espresso catering, subscriptions, and **pure-CSS FAQ accordion** (`<details>`/`<summary>`)
  - `about.html` — Brand story and sourcing commitments
  - `contact.html` — Tasting/event inquiry form and neighborhood bar hours
- [x] **Footer:** Consistent roasted-espresso footer with quick links, hours, contact email, and SVG social links.
- [x] **60-30-10 Color Palette & Cafe Typography:** 60% oat-milk white (`#FFFFFF`), 30% roasted espresso (`#231712`) & warm crema (`#F0E6DA`), and 10% caramelized jaggery accent (`#9A4B22`), paired with `Cormorant Garamond` and `DM Sans`.
- [x] **Responsive & Zero Overlap:** Built with CSS Grid, Flexbox, `box-sizing: border-box`, and fluid `clamp()` sizing tested across desktop (`1440px`), laptop (`1024px`), tablet (`768px`), and mobile (`390px`).

## Folder Structure

```text
task 1/
├── index.html          # Landing page
├── catalog.html        # Pure-CSS filterable menu & bean catalog
├── services.html       # Catering, cupping & pure-CSS FAQ accordion
├── about.html          # Brand story & sourcing values
├── contact.html        # Tasting reservation form & cafe hours
├── styles.css          # Shared CSS3 design system & responsive rules
├── README.md           # Project documentation
└── images/             # Bespoke Coco Brew photography
    ├── hero-coco-brew.jpg
    ├── cold-brew-coconut.jpg
    ├── pour-over-craft.jpg
    ├── cafe-interior.jpg
    ├── pastry-pairings.jpg
    └── coffee-beans-roast.jpg
```

## Pure-CSS Interactive Features (No JavaScript)

1. **Responsive Mobile Navigation:** Uses a hidden `<input type="checkbox" id="nav-toggle">` and sibling selectors to toggle the mobile menu cleanly below `900px`.
2. **Menu Category Filtering (`catalog.html`):** Uses radio inputs (`#cat-all`, `#cat-coconut`, `#cat-coffee`, `#cat-pastry`, `#cat-beans`) with CSS `~` sibling selectors to filter menu cards in real time.
3. **Expandable FAQ (`services.html`):** Uses semantic `<details>` and `<summary>` elements styled with CSS transitions.
4. **Micro-interactions:** Smooth card lifts, image zoom-on-hover, button press states, and `prefers-reduced-motion` support.

## How to Run Locally

Open `index.html` directly in any modern browser, or serve the `task 1` folder with a static server (e.g., VS Code Live Server or `python -m http.server`).
