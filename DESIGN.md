# DESIGN.md — Strict 5-Colour Anti-Slop System (Bloomy-Zoomy)

## 1. Core Design Rules
1. **Strict 5-Colour Reference Palette (Zero Gradients):**
   - **Beige:** `#F5EFE0` (warm canvas & kid screen backdrop)
   - **Green:** `#2D8A4E` (leaf sage, safe confirmations, primary actions)
   - **Bright Yellow:** `#FFD22B` (counting, daily quest, highlights)
   - **Bright Red:** `#E6392F` (Bunga Raya red, central Snap/Keep button, safety stop badge)
   - **Blue:** `#2673E8` (Hear/Voice button & audio cues)
   - *(Neutrals: `#FFFFFF` flat card surface, `#1A211B` dark ink borders & text)*
2. **Strictly Two Fonts Only:**
   - **Rounded Display (`Fredoka`):** Headings and bold 1–2 word kid labels.
   - **Plain Readable Sans (`Plus Jakarta Sans`):** Calm, readable body text on the laptop landing page.
3. **Huge Thumb-Sized Hardware Buttons (`92px` tall) with Icon + Spoken Label:**
   - Kid screens avoid on-screen button clutter and rely directly on the Mosaic device's physical **Blue**, **Red**, and **Yellow** thumb buttons (plus **Green Home**), each pairing a bold custom SVG icon with a spoken label.
4. **Custom Malaysian 2D Pixel Sprites (Zero Stock Emoji):**
   - Hand-crafted 16×16 pixel sprites (`shape-rendering: crispEdges`) for **Bunga Raya**, **Rambutan**, **Kuih Lapis**, **Bunga Melur**, **Bloomy Sprout**, and **Safety Shield**.
5. **Audience Separation & Zero Decorative Noise:**
   - **Kid Mosaic Device (`/`):** Bold, nearly wordless (1–2 words per frame), driven by hardware buttons across 10 frames.
   - **Laptop Landing Page (`/landing`):** Calmer, spacious, text-friendly product overview—no Parent Panel, no gradients, no glassmorphism, no floating blobs, no sparkles.
