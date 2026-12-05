# DESIGN.md: Peppa

## The sentence
A grown-up holds a squishy toy camera, points it at the world, and hears it teach their child in three languages.
Every screen serves that sentence.

## Story (keynote order, one idea per screen)
1. **Hello**: "Kids ask 'what's that?' all day long. Now something answers."
2. **Three things → one**: a camera that knows what it sees, a teacher that speaks three languages, a guardian that calls home. "Not three things. One friend."
3. **Snap** (`#snap`): pick a toy, press the orange button, and the screen goes Nice photo! → thinking → name → EN / BM / 中文 lesson.
4. **My finds** (`#finds`, `#finds/<id>`): every snap lands on the shelf. Each find has its own address and Back returns to the card.
5. **Careful** (`#careful`): the knife isn't kept and the parent's phone on the nightstand gets the alert. Holding orange for 3 s sends an SOS.
6. **One more thing** (`#adventure`): Today's Adventure, built from the visitor's actual finds.
7. **Close**: real specs only.

## Material
- **Plush, not plastic.** Every 3D object uses fleece sheen, a woven bump texture, running-stitch seams and chubby proportions. It all lives in `src/site/Stage.tsx` and is built in code. There are no downloaded models.
- **Peppa is the ESP-Mosaico in a stuffed suit.** The 480×480 screen is the face (eyes when idle, viewfinder in the toybox). The orange button sits on top, Back on the left, power on the right and the camera lens on the back.
- Peppa is a yellow bear-eared plush and must never look like a pig.

## Colour has a job
| Token | Hex | Used for |
|---|---|---|
| cream | `#F7F0E1` | stage and page |
| paper | `#FFFDF7` | cards, speech, dialog |
| ink | `#23301F` | text, borders, button depth |
| yellow | `#FFD22B` | Peppa herself, selection |
| orange | `#FF7A2F` | the one action: Snap (ink text on it) |
| blue | `#2673E8` | hearing words, language |
| green | `#2D8A4E` | a correct find |
| red | `#E6392F` | safety only |

## Type
Fredoka for headings and button labels. Plus Jakarta Sans for reading text. Nothing else.

## Controls
- Buttons are stuffed pillows: a filled face with a dashed stitch inside, and ink depth below. The `<button>` hit area never moves; only `.face` presses down.
- The toybox is real radio inputs, so arrow keys work. Snap is a real button. Finds are links.
- Hold for SOS works by pointer or by holding Space/Enter.
- Reduced motion: the stage jumps to each pose and nothing bobs, squashes or buzzes. Every action still works.

## Game references (behaviour only; all art is original)
- Title idle (Peppa's eyes follow the pointer while the headline holds still): `spiderman-ps4-perch-title-idle`.
- Lock-on ring with inward ticks that snaps to the chosen toy: `dragon-ball-z-tenkaichi-tag-team-psp-gamebox-controls`.
- Shelf → item → Back to the same shelf spot: `gran-turismo-psp-opening-study`.

## Honesty rules
- The child name (Aisyah) and the place are labelled as samples on the page.
- Copy uses only facts from the build: ESP-Mosaico, 2.16″ 480×480 touch screen, about 2–3 s to an answer over a phone hotspot, EN/BM/中文, ages 3–6.
