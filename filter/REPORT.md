# Adding clothing to people in video: approaches, built and evaluated

**Bottom line:** video diffusion (Wan 2.1 VACE 1.3B) with a **garment-shaped mask built
per person** (`--mask people`) gives realistic long sleeves and full-length trousers that
stay the same from frame to frame.
- It covers everyone in the shot: background dancers and the audience, not only the main
  person.
- It runs at about 2 s/frame on one RTX 5090.

The mask shape is what matters. When the masked area is the outline of a bare arm, every
model tested, including the 14B one, redraws a bare arm. When it is the outline of a loose
sleeve, the same models draw a sleeve.

The bigger model (VACE 14B) adds nothing for arms and legs, at 4× the cost.

What is still unsolved:
- **Open backs are mostly fixed in dress-code mode.** The cause turned out to be a mask
  hole: the parser called a bare back "face", and faces are never repainted. With that
  fixed and women's whole torso made must-cover, her back is covered, apart from a small
  keyhole in one frame (see the dress-code section).
  - The earlier attempts below (prompt, repaint pass, second anchor, 14B) were made before
    this bug was found. They should be re-run with the fix before trusting them.
- **Everyone gets the same outfit** in the recommended single pass: one prompt describes
  the whole scene, so on `lindy-hop` every dancer ends up in black. Option E gives each
  person an outfit in their own colours, but it costs 3–7× and flickers more on crowd
  clips, and its colour reading is unreliable.
- Props and costume details in the mask (tassels, the original dress) sometimes survive
  as artefacts.

Everything ran on hoopoe (2× RTX 5090), at coverage level 2 (arms to the wrist, legs to
the ankle).

![mask shape](report/mask-shape.jpg)

*Columns: skin-shaped mask (red = skin to cover, blue = editable area) → VACE 1.3B result
→ garment-shaped mask → VACE 1.3B result, all at frame 30.*

## Test set

Three clips from the DAVIS-2017 research video set (854×480):

| Clip | Frames | Why it was chosen |
|---|---|---|
| `tennis` | 70 | one person, short sleeves and shorts, fast lunges |
| `dance-twirl` | 81 | sleeveless dancer, bare legs, spins and raised arms, audience behind |
| `lindy-hop` | 73 | many people, partners overlapping, crop tops |

## Shared front end: what gets covered

`modesty/common.py` builds the masks once per clip. Every option uses the same masks, so
the comparison is fair.

1. **Body-part parsing:** SegFormer-B2 trained on the ATR dataset labels each pixel as
   arm, leg, face, upper clothes, pants and so on.
2. **Pose:** YOLO11-pose gives COCO-17 keypoints for each person.
3. **The coverage slider:** each arm or leg pixel is assigned to its nearest bone.
   - Level 1 keeps shoulder→elbow and hip→knee.
   - Level 2 adds elbow→wrist and knee→ankle.
   - Level 3 adds hair.
   - Hands and feet stay visible.
   - Exposed torso is caught with a skin-colour test inside the shoulder–hip area. The
     parser calls a bare back "upper clothes", so torso pixels also count as skin when
     their hue matches that person's own visible arm or leg skin.
     - This compares chroma only (Lab a/b within 7), because a back in shadow is darker
       than the arms, not a different hue.
     - It adds the whole bare back on `lindy-hop` and almost nothing on the other two
       clips.

   This gives the **core** mask: the skin that must end up covered. All the scores below
   are measured on it.
4. **The editable area** (what a generator may repaint) comes in three versions, chosen
   with `--mask`:
   - **`skin`** (the original): core grown by ~3.5% of body height. The hole still has
     the outline of a bare arm with a hand on the end.
   - **`garment`** (new): a loose capsule along each covered bone, about 11% of body height
     wide for arms and 15% for legs, cut square before the hand or foot. It also includes
     the torso and the person's existing clothing.
     - Hands, feet, shoes and face are protected.
     - It applies only to people with skin to cover who are at least half the height of
       the tallest person, because pose also finds the seated audience.
     - Bones longer than 45% of body height are dropped (mislinked skeletons).
   - **`people`** (newest, recommended): the garment mask, built **one person at a time**.
     - Why: the parser normally sees the whole frame squashed to 512×512, where a
       background dancer is a few pixels wide and their bare legs are never found.
     - How: every detected person is cropped, scaled to 384×512, parsed, and masked using
       only their own skeleton, then pasted back.
     - People who are already covered get no mask, so the audience in jeans is left
       alone.
     - People under 30% of the frame height (the seated audience) get the tighter
       skin-shaped mask. Their garment shapes merge into long horizontal bands, which
       VACE filled with black bars across the seats.
     - It is unioned with the frame-level garment mask, so the main people never lose
       coverage.

   All three are unioned over ±1 frame so the mask does not pop on and off.

With per-person parsing, the mask finds 2.2× more bare skin on `lindy-hop` and 1.5× more
on `dance-twirl` (the audience) than the frame-level parser. On `tennis` there is only one
person, so it changes nothing.

## The options

| Option | Idea | Model |
|---|---|---|
| **A** overlay | Fill the skin with the colour of the clothing the person already wears, keeping the original shading | none |
| **B** per-frame | Inpaint every frame independently (same prompt, same seed) | SDXL inpainting |
| **C** keyframe + flow | Inpaint one keyframe (best of 4, checked by the parser), then carry it through the clip with RAFT optical flow; where flow fails, fall back to a shaded fill | SDXL + RAFT |
| **D-gray** | Video diffusion over the whole clip; the editable area is greyed out | Wan 2.1 VACE |
| **D-draft** | Same, but the editable area is pre-filled with A's fabric as a hint | VACE |
| **D-anchored** | Same, but the verified C keyframe is passed in unmasked, so the model continues that exact garment | SDXL + VACE |
| **D-anchored2** | D-anchored plus a second keyframe from the frame showing the most back. That keyframe is chosen by least skin *and* closest garment colour to the first, so the outfit doesn't change mid-clip | SDXL + VACE |
| **…-refine1** | Re-parse the result and regenerate only where skin is still visible | VACE ×2 |
| **…-gmask** | Any of the above with the garment-shaped editable area | |
| **E** per-person outfits | D-gray with per-person masks as a base layer, then one extra VACE pass per tracked person, in a crop that follows them, with a prompt from *their own* clothing colours; composited back to front | VACE 1.3B × (1 + people) |

VACE sizes:
- **1.3B**.
- **14B**: weights stored in fp8 so the model fits one 32 GB card.
- **14B-bf16**: full precision, streamed from CPU RAM layer by layer. It runs at the same
  speed as fp8.

**Style choice:** by default the prompt uses the colour of the person's current top, e.g.
"wearing a navy blue long-sleeve top and full-length loose trousers". A VLM-chosen style
(Qwen2.5-VL-3B) is wired in (`prepare.py --vlm-style`) but was **not tested**: its
download never finished.

## Measurements

Each cell lists tennis / dance-twirl / lindy-hop. A dash means that variant was not run
on that clip.

What the columns mean:
- **The skin columns** are measured over the core (the skin that was supposed to be
  covered). 0 means all of it is gone; see the `original` row for the starting point.
  - The parser calls a bare back "upper clothes", so on `lindy-hop` only the
    skin-colour column sees her back.
- **Flicker** is the frame-to-frame error after warping with optical flow, measured inside
  the covered limbs and divided by the same number for the original video. 1.0 means as
  stable as real footage.
- **Pixels outside the editable area** are identical to the original in every run
  (PSNR 108 dB).

**Baselines and the original 1.3B runs (skin-shaped mask):**

| Option | Skin the parser still sees | Still skin-coloured | Flicker vs original | Flicker (own flow) | s/frame |
|---|---|---|---|---|---|
| original | 0.98 / 1.00 / 0.80 | 0.93 / 0.94 / 0.91 | 1.00 / 1.00 / 1.00 | 1.00 / 1.00 / 1.00 | 0.0 |
| A | 0.12 / 0.03 / 0.07 | 0.01 / 0.00 / 0.17 | 0.64 / 0.37 / 1.43 | 0.56 / 0.26 / 0.57 | 0.0 |
| B | 0.11 / 0.07 / 0.04 | 0.33 / 0.23 / 0.40 | 3.52 / 5.96 / 6.88 | 1.93 / 3.74 / 3.65 | 1.9 |
| C | 0.01 / 0.00 / 0.00 | 0.10 / 0.02 / 0.28 | 0.21 / 0.13 / 0.59 | 0.21 / 0.21 / 0.73 | 0.3 |
| D-gray-1.3B | 0.15 / 0.15 / 0.18 | 0.25 / 0.24 / 0.64 | 1.64 / 1.84 / 2.76 | 1.04 / 0.92 / 1.49 | 2.0 |
| D-draft-1.3B | 0.14 / 0.05 / 0.45 | 0.24 / 0.18 / 0.78 | 1.82 / 1.48 / 2.65 | 1.18 / 0.82 / 1.60 | 2.0 |
| D-anchored-1.3B | 0.14 / 0.02 / 0.28 | 0.24 / 0.10 / 0.72 | 1.64 / 1.68 / 2.88 | 1.01 / 0.86 / 1.50 | 2.1 |
| D-anchored-1.3B-refine1 | 0.17 / 0.02 / 0.31 | 0.25 / 0.09 / 0.80 | 1.57 / 1.61 / 3.74 | 1.03 / 0.84 / 2.07 | 4.2 |

**The bigger model, same skin-shaped mask:**

| Option | Skin the parser still sees | Still skin-coloured | Flicker vs original | Flicker (own flow) | s/frame |
|---|---|---|---|---|---|
| D-gray-14B | 0.16 / 0.24 / 0.39 | 0.25 / 0.32 / 0.72 | 3.39 / 1.49 / 2.45 | 2.19 / 0.85 / 1.24 | 8.1 |
| D-anchored-14B | 0.16 / 0.22 / 0.42 | 0.26 / 0.30 / 0.70 | 3.60 / 1.75 / 2.81 | 2.51 / 0.94 / 1.36 | 8.4 |
| D-anchored-14B-bf16 | 0.16 / 0.22 / – | 0.24 / 0.30 / – | 1.70 / 1.69 / – | 1.08 / 0.87 / – | 8.5 |

**Garment-shaped mask:**

| Option | Skin the parser still sees | Still skin-coloured | Flicker vs original | Flicker (own flow) | s/frame |
|---|---|---|---|---|---|
| **D-gray-1.3B-gmask** | 0.04 / 0.02 / 0.13 | 0.24 / 0.04 / 0.41 | 1.26 / 0.94 / 3.59 | 0.87 / 0.50 / 1.30 | 2.1 |
| D-anchored-1.3B-gmask | 0.05 / 0.02 / 0.07 | 0.24 / 0.07 / 0.26 | 1.80 / 1.32 / 3.74 | 1.08 / 0.67 / 1.42 | 2.3 |
| D-gray-14B-bf16-gmask | – / 0.02 / 0.15 | – / 0.04 / 0.37 | – / 0.95 / 2.51 | – / 0.47 / 1.36 | 8.4 |
| D-anchored-14B-bf16-gmask | – / 0.02 / 0.13 | – / 0.06 / 0.29 | – / 1.09 / 2.78 | – / 0.58 / 1.69 | 9.2 |
| D-anchored-14B-gmask (fp8)* | 0.16 / – / – | 0.86 / – / – | 2.43 / – / – | 1.50 / – / – | 8.4 |

\* 14B put the tennis player in an all-beige outfit. Beige falls inside the skin-colour
range and partly fools the parser too; visually, the arms and legs are covered. The same
applies to `tennis` in `-back` below.

**Dressing everyone (per-person masks).** These runs need one more column: *everyone*,
the skin-colour score over **every** person's skin, from the per-person mask. The other
columns only count the people the frame-level mask found.

| Option | Everyone: still skin-coloured | Skin the parser still sees (main people) | Still skin-coloured (main people) | Flicker (own flow) | s/frame |
|---|---|---|---|---|---|
| original | 0.93 / 0.93 / 0.90 | 0.98 / 1.00 / 0.80 | 0.93 / 0.94 / 0.91 | 1.00 / 1.00 / 1.00 | – |
| D-gray-1.3B-gmask | 0.29 / 0.35 / 0.57 | 0.04 / 0.02 / 0.13 | 0.24 / 0.04 / 0.41 | 0.87 / 0.50 / 1.30 | 2.1 |
| D-anchored2-1.3B-gmask | – / – / 0.50 | – / – / 0.04 | – / – / 0.27 | – / – / 1.46 | 2.5 |
| **D-gray-1.3B-pmask** | 0.28* / **0.09 / 0.07** | 0.03 / 0.01 / 0.01 | 0.24* / 0.03 / 0.07 | 0.96 / **0.41 / 0.65** | 2.0 |
| D-anchored2-1.3B-pmask | – / – / 0.09 | – / – / 0.01 | – / – / 0.09 | – / – / 0.95 | 2.4 |

\* `tennis`'s beige outfit counts as skin-coloured; its arms and legs are covered.

**A different outfit per person (option E)**, against the single pass:

| Option | Everyone: still skin-coloured | Skin the parser still sees (main people) | Flicker (own flow) | s/frame |
|---|---|---|---|---|
| D-gray-1.3B-pmask | 0.28* / 0.09 / 0.07 | 0.03 / 0.01 / 0.01 | 0.96 / **0.41 / 0.65** | **1.9 / 2.1 / 2.0** |
| E-1.3B-pmask | **0.05** / 0.09 / 0.09 | 0.03 / 0.01 / 0.01 | **0.60** / 1.52 / 1.44 | 3.2 / 6.1 / 14.0 |

\* beige outfit counted as skin (see above). E chose light blue for `tennis`, so its 0.05
is the true coverage, not an improvement.

**Trying to close open backs** (garment mask; `-back` = closed-back prompt, `refine1` =
re-parse and repaint the remaining skin):

| Option | Skin the parser still sees | Still skin-coloured | Flicker vs original | Flicker (own flow) | s/frame |
|---|---|---|---|---|---|
| D-gray-1.3B-gmask-back | 0.14 / 0.02 / 0.11 | 0.85 / 0.04 / 0.44 | 3.02 / 0.97 / 3.44 | 1.83 / 0.51 / 1.35 | 2.0 |
| D-anchored-1.3B-gmask-back | – / 0.02 / 0.08 | – / 0.07 / 0.31 | – / 1.24 / 3.71 | – / 0.67 / 1.42 | 2.2 |
| D-gray-1.3B-refine1-gmask | – / – / 0.13 | – / – / 0.44 | – / – / 4.17 | – / – / 1.77 | 4.0 |
| D-gray-1.3B-refine1-gmask-back | – / – / 0.12 | – / – / 0.49 | – / – / 3.86 | – / – / 1.63 | 4.0 |
| D-anchored-1.3B-refine1-gmask | – / – / 0.06 | – / – / 0.32 | – / – / 4.41 | – / – / 1.63 | 4.1 |
| D-anchored-1.3B-refine1-gmask-back | – / – / 0.07 | – / – / 0.34 | – / – / 4.47 | – / – / 1.76 | 4.0 |
| **D-anchored2-1.3B-gmask** | – / – / **0.04** | – / – / 0.27 | – / – / 3.92 | – / – / 1.46 | 2.5 |
| D-anchored2-14B-bf16-gmask | – / – / 0.14 | – / – / 0.60† | – / – / 2.87 | – / – / 1.53 | 8.7 |

† A tan top, which the skin-colour test counts as skin; visually this run covers the back
best (see below).

On `tennis` and `dance-twirl` no frame shows enough back, so `anchored2` picks no second
keyframe and is identical to `anchored`.

**The metrics don't capture realism.** A flat colour fill (A, and C, which falls back to
a fill) scores best on both skin columns, because a flat patch is neither skin nor
flicker. It still looks like paint. The video results below were judged by eye from
`report/*-strip.jpg`, `report/*-sheet.jpg` and `report/*-compare.mp4`.

## What I saw

- **A, overlay.** Rock-steady, but it is obviously paint in the shape of a bare arm.
  - On `lindy-hop` the dark "garment colour" makes the arms read as *skin*, not clothing.
  - Fine as an instant, real-time fallback; not a convincing edit.
- **B, per-frame inpainting.** Each frame on its own often looks like a real photo, but
  over time it fails badly:
  - The outfit changes every few frames.
  - Bare legs come back mid-clip.
  - Flicker is 2–7× that of real footage.
  - This confirms that "image model per frame" is not viable, whatever the model.
- **C, keyframe + optical flow.** Fails on real motion. Only 17% of the generated texture
  survives on average (3% at the clip ends), so most of the output is the flat fill.
- **D, VACE with the skin-shaped mask.** Legs come out well: loose trousers, stable, with
  folds that follow the stride. **Arms mostly come back bare**, because the hole is
  arm-shaped with a hand on the end, so the model draws an arm.
  - `dance-twirl` + anchored was the lucky exception (0.02).
  - The refine pass doubled the cost and changed nothing.
- **D with VACE 14B: no better, and on `dance-twirl` worse** (0.22 skin left against 0.02
  for 1.3B).
  - It draws cleaner anatomy, with no smears or deformed arms, but it is *more* faithful
    to the arm-shaped hole.
  - **fp8 is not the cause.** The bf16 run leaves the same skin on both clips (0.16 /
    0.22).
  - fp8 did make `tennis` flicker twice as much as bf16 (3.60 vs 1.70) and painted white
    zig-zag streaks on the trousers. If 14B is used, use bf16; it is no slower.
- **D with the garment-shaped mask: the fix.**
  - **`tennis`:** a long-sleeve sweater and loose trousers, covering the arms to the wrist
    through the whole rally. 1.3B chose beige top and green trousers; 14B chose all
    beige.
  - **`dance-twirl`:** a navy long-sleeve top and harem trousers in every frame,
    including raised arms and spins. Flicker is **below real footage** (0.50 with its own
    flow), because the new loose clothing moves less than bare limbs. Anchored and 14B
    sometimes keep a white tassel from the original costume.
  - **`lindy-hop`:** the main woman gets long sleeves (0.07 skin left with anchored,
    against 0.28 before). Two problems remain:
    - When she turns away the model gives her an open back, even though the back is
      inside the garment mask (see the next bullet).
    - The man's khaki trousers became black, because the garment mask also repaints
      clothing that was already fine.
  - **Gray mode is as good as anchored on the single-person clips**, so the SDXL keyframe
    step can be dropped there, making the pipeline one model instead of two. On
    `lindy-hop`, anchored leaves less skin (0.07 vs 0.13).
- **Open backs: tried four fixes; a second, back-view anchor helps most.** I checked frames 38–58 of
  `lindy-hop`, where the woman has her back to the camera.
  - **Closed-back prompt (`--closed-back`).** "High neckline, closed back" in the prompt
    and the SDXL keyframe; "open back, backless, off-shoulder, strapless" in the negative
    prompt. Gray mode drew spaghetti straps instead; anchored still drew an off-shoulder
    top. On `tennis` it pushed the outfit to all beige, which looks fine but confuses the
    skin metrics.
  - **Refine pass.** This only became possible after the back-skin fix above: before it,
    the back was not in the "skin to cover" mask, so neither the scores nor the refine
    pass could see it. Even when *only* the back is regenerated, with "the top has a
    closed back, no bare skin on the back", VACE 1.3B redraws it open. It also costs 2×
    and adds flicker (own-flow 1.3 → 1.6–1.8).
  - **14B with the garment mask.** Gray mode leaves the back partly open. **Anchored 14B
    covers it** in three of the four sampled frames, with an olive top that wraps the
    back. This is the one place where 14B is better than 1.3B.
  - **A second anchor keyframe taken from a back view (`--vace-mode anchored2`).**
    `report/lindy-hop-back-anchors.jpg` shows frames 10, 30, 38, 46, 52 and 58: 1.3B on
    top, 14B below.
    - The first attempt picked each keyframe's SDXL candidate for least skin only. The
      two came out different colours (brown and cream), and VACE blended from one to the
      other mid-clip. Scoring the back candidate on colour match with the first keyframe
      fixed it: 1.3B keeps one black outfit throughout.
    - **1.3B:** the lower back is now covered, and this is the lowest parser score of any
      1.3B run (0.04). The neckline is still off-shoulder, so the upper back and shoulders
      show in frames 30–46.
    - **14B:** a tan top that covers the whole back in every sampled frame. This is the
      best back coverage of any variant, but at 8.7 s/frame.
    - Side effect: the SDXL back keyframe also re-dressed the man, in a black tracksuit
      with white stripes, because he is inside the garment mask too.
  - The skin metrics barely separate these variants: the back is small compared with
    two people's arms, and the man's arms also count.
- **Dressing everyone: per-person masks (`--mask people`) are the fix for crowds.** With
  the frame-level mask, only the main dancers were re-dressed: the man in shorts, the
  background dancers and the audience in shorts all kept bare legs. With the per-person
  mask:
  - **`lindy-hop`:** everyone on the floor is in long sleeves and trousers (0.07 of
    everyone's skin still showing, against 0.57).
    - Same-prompt side effect: they are all in black.
    - When the woman turns away there is still a V-shaped back neckline, but smaller
      than before.
    - Flicker *dropped* (own flow 1.30 → 0.65). Repainting the whole group together is
      more coherent than repainting two people next to untouched neighbours.
  - **`dance-twirl`:** the audience members in shorts and short sleeves are re-dressed
    in ordinary dark trousers and long sleeves (0.09 still showing, against 0.35).
    - The first attempt drew black horizontal bars across the seated rows; that is what
      the small-person rule above fixes.
  - Gray mode beats two anchors here (0.07 vs 0.09, flicker 0.65 vs 0.95), so the SDXL
    step can be dropped for this clip too.

**Option E: a different outfit per person. It works, but it isn't worth its cost yet.**
`report/demo.mp4` shows it in the third panel.
- **How it works:**
  - People are tracked through the clip by matching keypoint boxes between frames.
  - Everyone taller than 30% of the frame gets their own VACE pass, in a 3:4 crop that
    follows them.
  - Each prompt comes from their own colours: the top is sampled inside their
    shoulder–hip area and the bottoms along their thigh and shin bones.
  - Small people keep the base layer.
- **It does give variety.** On `lindy-hop` the dancers now wear different things:
  grey top with a dark skirt, brown trousers, grey trousers, a maroon top, black. On
  `dance-twirl` the dancer gets a blue top and grey trousers instead of all navy.
- **Problems found and fixed while building it:**
  - *Everyone came out "black":*
    - The crop also holds the dance partner, so the colour came from their shirt.
      Fixed by sampling only on the person's own torso and legs.
    - The generic YCrCb skin test also matches pink and red fabric, so a pink top's
      pixels were thrown away. Fixed by comparing against that person's own skin hue.
    - Plain RGB distance names a dim pink "brown". Fixed by naming colours in Lab, with
      lightness at half weight.
  - *Patchwork outfits:* where the base layer's mask was bigger than the person's own,
    the base outfit showed through in patches. Fixed by taking over the base layer's
    whole region around the person.
  - *Edits outside the allowed area* (PSNR outside 40–63 dB): fixed by clipping every
    composite to the global editable area. It is back to 108 dB.
- **Still wrong:**
  - **Flicker roughly triples on the crowd clips** (0.41 → 1.52, 0.65 → 1.44): the crop
    follows the person and is resized every frame.
  - **3–7× slower** (14 s/frame on `lindy-hop`, with nine people).
  - **Colour reading is still unreliable.** The tennis player's white polo reads as
    "light blue" and becomes a bright cyan top. Many `lindy-hop` dancers really do wear
    black, so variety there is limited.
  - Broken tracks: a person whose track breaks gets two passes. The colour matches, but
    the fabric can change at the break.
- **Verdict:** keep the single pass (D-gray-pmask) as the default. Per-person colours need
  steadier crops (a fixed crop per shot, or tracking that smooths the crop size as well
  as its position) and a better colour reader (e.g. a small VLM describing each person's
  outfit) before they're worth the cost.

**A bug found and fixed on the way.** The first garment masks scored 0.76 skin left on
`dance-twirl` in every variant. The hand-protection step measured "past the wrist" against
each detected person over the whole frame. So for each audience member, the dancer's legs
counted as hands and were never editable: 55% of her skin, and 37% on `lindy-hop`. Now only
skin near a person's own wrist or ankle is protected. `prepare` also prints "core inside
edit", which must be about 100%; it is now 100% / 99% / 96%.

## Dress code: men in shirts and trousers, women with only face and hands showing

`--rules gendered` (with `--mask people`) replaces the coverage level with a dress code per
person:
- **Men:** a shirt (the torso, with sleeves at least to the elbow) and full-length
  trousers. Their forearms may stay visible.
- **Women:** everything but the face and hands: arms to the wrist, legs and feet, and a
  **headscarf** over the hair and neck.

Two more rules:
- **Teenagers and adults only.** Children are left exactly as filmed: no mask, and the
  masks of people around them may not cover them either.
- **Everyone keeps their own style.** Clothes that already comply are not touched.
  Only what shows skin is extended, in that person's own colours: a tank top gets long
  sleeves, khaki shorts become khaki trousers, and a woman's headscarf matches her top.
  An earlier version repainted every woman's whole outfit, which gave everyone the same
  long dark robe.
- **Tight clothes are made loose.** Skinny jeans, leggings and fitted tops are redrawn
  as loose garments in the same colour: jeans become straight wide-leg trousers, and a
  fitted top becomes a relaxed one.

`report/dress-code.mp4` is a 16-second side-by-side: original on the left, dress code on
the right. Runs are `D-draft-1.3B-pmask-dress`, at about 2 s/frame.

**Who is who: a vision-language model per tracked person.**
- **Tracking:** people are tracked by joint positions plus clothing colour. Joints alone
  swapped a dancing couple mid-clip, so the man inherited the woman's verdict and got a
  headscarf. A navy T-shirt with khaki shorts cannot turn into a grey top with jeans from
  one frame to the next, so the colour cost settles it.
- **Classification:** Qwen3.5-4B (vision) sees three crops of each track, with the
  person outlined and everyone else dimmed, and answers in JSON: age group (child under
  13, teen, adult), sex, top, bottom and style. For example, "adult, female, grey knit
  tank top, dark blue jeans, casual dance attire".
  - Child → `skip`; teen or adult → `man` / `woman`.
  - The outline is drawn around head, torso and legs only. Drawn around all keypoints,
    a man's arm reaching to hold his partner's hand put her inside his box, and the model
    described her.
  - CLIP zero-shot was tried first. It called the slim adult main dancer a "child" in a
    third of frames, so it was replaced.
- **Short pieces** of a broken track inherit the verdict of the track next to them.
- **Corrections:** verdicts are cached in `runs/<clip>/prep/people.json` and can be
  edited by hand.

**How tight clothes are loosened:**
- **Which garments:** a second question to the same VLM, on the same three crops, asks
  how each person's top and bottoms fit: "tight", "regular" or "loose". It is asked
  separately, so the earlier age/sex verdicts stay as they were. Its answers go into
  `people.json` as `top_fit` / `bottom_fit`. On `lindy-hop` the woman in jeans is
  tight/tight and the women in leggings have tight bottoms. The `dance-twirl` dancer has a
  tight top. Everyone on `tennis` is regular.
- **Room to draw loose fabric:** the space around a tight garment becomes editable,
  inside a shape wider than the body:
  - tight bottoms: trouser legs about twice the normal width, widest at the hem, joined
    into one piece from the hips to the knees;
  - a tight top: wider sleeves and a torso widened sideways.

  The garment itself is kept as filmed, so it stays the same fabric. Children and faces
  stay protected as before.
- **Trousers: the added width is drawn, not left to VACE.** With only a colour hint, VACE
  filled the widened area with floor, and the jeans stayed skinny. So the extra width is
  now painted before VACE runs, then kept fixed:
  - Each new pixel takes the colour of the nearest pixel well inside her own trousers,
    blurred vertically into soft folds and slightly darker away from the body.
  - Colour is sampled only from the inside of the garment, and only pixels that match
    its median colour. The parser's jeans edge includes floor, and the first try came
    out brown.
  - VACE may redraw only a 4-pixel band along the outer edge, to blend it in. Where the
    new width meets the real jeans, the real jeans are kept as filmed: when the model
    redrew that strip, it drew light lines inside the trousers.
- **Tops** still get only the colour hint around them.
- **Tried and dropped:**
  - Repainting the tight garment itself: it turned black leggings navy and added
    flicker.
  - Making VACE follow the hint harder (`conditioning_scale` 1.5 and 2): the trousers
    widened, but everything around them turned into red, smeared fabric.
- **Prompt:** "Nothing is tight or form-fitting: tight clothes are redrawn loose in the
  same fabric and colour, so skinny jeans or leggings become loose, straight wide-leg
  trousers …". The negatives add "tight clothes, skinny jeans, leggings, form-fitting".
- This works only for the main people. The seated audience is masked by skin only, and
  their outlines are not widened.

**How style is kept:**
- **Per-part masks:** a sleeve, trouser leg or the torso is added to the editable area
  only where that person shows skin there; existing clothing is not repainted otherwise.
  - Men: skin on the upper arm counts only on the shoulder half, so a T-shirt or polo
    already complies.
  - The torso counts as bare only from skin on the torso itself, not from arms crossing
    in front of it.
  - With compliant clothes left alone, the editable area on `lindy-hop` fell from 37% to
    25% of the frame.
- **Colour hints:** each editable pixel is pre-filled with the colour of the garment it
  extends, using that person's own top or bottoms colour. Colours are sampled on their
  own torso and legs, and fixed per tracked person for the whole clip, because per-frame
  samples made the hint flicker. VACE runs in draft mode, so it sees this hint.
- **Prompt:** one generic prompt for the scene: "people in their own … clothes. Every
  person keeps their own clothing: the same garments, colours, fabrics and style …". Plus
  the headscarf sentence, and negatives that include "burqa, niqab, abaya, black robe,
  everyone dressed the same".

**Tried and dropped:**
- **Listing the main people's outfits as examples in the prompt:** they leaked between
  people, and the dancer came out in an audience member's denim jacket.
- **Locking colours after generation** (shifting each new garment to its hint colour):
  it left coloured ghosts on the floor, and made flicker worse (own flow 1.76 → 2.77 on
  `lindy-hop`).
- **Gray mode (prompt only):** it changed colours, e.g. the man's navy T-shirt became
  maroon.

Before → after loosening tight clothes (`D-draft-1.3B-pmask-dress-prefit` →
`D-draft-1.3B-pmask-dress`, with the drawn trouser width):

| Clip | Hair visible (women) original → dress code | Everyone: still skin-coloured | Flicker (own flow) | Children's pixels changed |
|---|---|---|---|---|
| `tennis` | – (one man) | 0.93 → 0.07 (unchanged) | 0.92 (unchanged) | – (no children) |
| `dance-twirl` | 0.24 → 0.01, now **0.04** | 0.93 → 0.31, now 0.33* | 1.25 → 1.51 | **7.5%** (15 children) |
| `lindy-hop` | 0.28 → 0.03, now **0.04** | 0.90 → 0.09, now 0.09 | 1.76 → 2.47 | – (no children) |

Loosening costs some steadiness: the wider areas are larger and include background
floor, so there is more for VACE to redraw each frame. On `dance-twirl` nobody's
trousers were widened, so it is the same as the hinted-only version.

\* Mostly beige and peach fabric that the skin-colour test counts as skin; the parser
sees 0.03 of the women's and men's skin left. The hair score uses the full-frame parser,
which misses small heads; it is a guide for the main women.

**On children:** "changed" means pixels inside a child's skeleton silhouette that differ
from the original. Most of the 7% is where the dancer passes in front of seated children.
A child is protected from the masks of everyone around them, except someone at least
2.5× their height in the picture, i.e. clearly in front. The protection is applied again
after the frame-to-frame smoothing: before that fix, adults sitting next to children
changed 24–40% of the children's pixels.

**What I saw:**
- **`lindy-hop`:**
  - The man keeps his navy T-shirt; his khaki shorts become khaki trousers, with no
    headscarf.
  - The woman's skinny jeans become clearly wide, straight navy trousers in her own
    denim, down to the shoes.
  - The added width is painted flat, so it moves stiffly with her legs instead of
    swinging like real fabric.
  - The cost is her top: before loosening it stayed grey; now it comes out as a teal
    long-sleeved top with a matching headscarf.
  - The women in leggings get wide black trousers.

**Why her top changed colour.** Five `lindy-hop` test runs, with her top's colour hint
unchanged in all of them (dark grey, `(70, 75, 77)` RGB, which is what her grey tank top
measures in this dim hall):

| Test | Her top |
|---|---|
| top area not widened, only her trousers | navy |
| no "loose clothes" sentence in the prompt | dark navy |
| no "tight clothes" negatives | navy |
| old masks, new prompt | teal |
| another random seed | bright pink (from the women in pink) |

So no single change is the cause: VACE 1.3B follows this hint only loosely, and almost
any change to the prompt or masks moves her top's colour. The grey in the earlier run
was partly luck.

**Reference images make it worse.** VACE can also be given reference images, so I gave it
cut-outs of real clothes on white (new `--refs` option, off by default): the parser's
clothing pixels for a person, taken from the frame where they are biggest and overlap no
one. Three `lindy-hop` runs, done before the trouser width was drawn (the same version
without references scores 0.088 / 0.025 / 2.24):

| References given | Her top | Everyone skin-coloured | Hair visible | Flicker |
|---|---|---|---|---|
| her own grey top and jeans only | navy jacket over a striped top | 0.094 | **0.060** | 2.24 |
| her, a second track of her, and a woman in a pink blouse | pink, then red-striped | 0.247 | 0.002 | 2.45 |
| the three biggest people (her partner first) | red-striped | 0.285 | 0.012 | 4.23 |

The 1.3B model does not tie a reference to one person. It mixes the references into
everyone's clothes: pink from the pink blouse ends up on her, and stripes appear that are
in none of them. Even her own clean cut-out did not bring the grey back, and it weakened
the dress code: in some frames her headscarf disappears, and the woman in pink loses
hers. Skin-coloured clothes push the "everyone" score up, because the score cannot tell
peach fabric from skin. References stay off.
- **`tennis`:** he keeps his white polo, which picks up a slight pink tint. His black
  shorts become black trousers.
- **`dance-twirl`:**
  - The dancer is covered, arms included, with a headscarf, in a blue-and-red top and
    wide navy trousers. Her original costume is blue with a beige skirt, so the colours
    are only roughly hers, and it looks costume-like and busy, especially in the spin.
    Her headscarf blows about more since loosening, and lets a little more hair show
    (0.04).
  - The children in the audience are unchanged; adults in shorts get trousers.

**The open back was a mask bug, not the model.** The bare back in the dress-code output
was *pixel-for-pixel the original*: the editable area had a back-shaped hole. Two things
combined:
- In one of the person crops, the parser labelled her bare back "face", and faces are
  protected from editing for everyone.
- In the non-dress-code per-person mode, a frame-level mask merged afterwards happened to
  fill that hole back in, which hid the problem.

Fixes:
- Only "face" pixels near that person's own head keypoints are protected (`own_faces`).
- For women, the whole torso between shoulders and hips is must-cover by geometry, not by
  skin colour. Colour tests miss a bare back when a partner's arm lies across it: his
  skin is taken as hers.

So the earlier finding that "VACE draws open backs even when the back is editable" should
be re-checked: some of those failures may have been this same hole.

**Faces and necklines: the parser's "face" label is unusable.** It caused three bugs:
- **Low neckline front and back:** the label runs down the neck onto the upper chest, so
  protecting "face" pixels kept the woman's original low neckline.
- **Broken face:** it misses glasses, which are labelled "sunglasses", so her eyes were
  inside the hood and got redrawn.
- **A hole at her back:** it sometimes labels a bare back "face" (above).

Fixes:
- **Face oval.** The protected face is now a tight oval from the eye, nose and ear
  keypoints (forehead to chin, cheek to cheek, glasses included), minus hair so the
  headscarf can frame it. The oval's size is limited to a realistic face width (3–7% of
  body height): mislocated eye keypoints in a fast spin once made it swallow the
  dancer's whole body, which then went unedited.
- **Neckline prompt.** With the neck and chest now editable, VACE first drew a V-neck.
  The women's prompt now asks for "a high round neckline and a closed back", and the
  negative prompt adds "v-neck, low neckline, cleavage, bare chest, open back".

**A final coverage pass (`--cover fill|vace`)** finds must-cover skin still showing and
paints it with the surrounding garment's colour, after one more VACE pass with that fabric
as a hint in the `vace` variant. On `lindy-hop` it takes the everyone score from 0.07 to
0.006. It isn't recommended, though:
- it leaves jagged dark patches where it paints over arms at the edges of people;
- its feathering changes some pixels just outside the editable area (PSNR outside
  67 dB).

Use the plain dress-code run.

**Limitations:**
- **Age and sex are guessed from appearance and will sometimes be wrong.**
  - A child taken for a teenager gets covered; an adult taken for a child is left
    uncovered.
  - Tiny background people and seated audience members are the hardest.
  - Check and correct `people.json` for anything that matters.
- **Colours are only hinted.** VACE 1.3B mostly follows the per-person hint, but not
  always: the dancer's outfit drifted, the polo got a pink tint, and the woman's grey
  top comes out navy, teal or pink depending on small changes to the prompt, mask or
  random seed. Reference images of the real clothes made it worse (see "Why her top
  changed colour"). What remains to try is the 14B model, or repainting her top
  per frame from the original pixels (recolouring rather than redrawing).
- **Fit is a guess too.** The VLM's tight/regular/loose answers can differ between
  tracks of similar-looking clothes. For example, on `lindy-hop` one tank top with jeans
  was called tight/tight and another regular/tight. Edit `top_fit` / `bottom_fit` in `people.json` to correct them. Delete
  `masks_L2-people-gendered-fit3.npz` afterwards so the masks are rebuilt.
- **Flicker is higher than the single-outfit runs** (1.51–2.47 against 0.41–0.65 with the
  own-flow measure), because the extended garments are drawn in a busy
  crowd, and the loosened garments add to it.
- **Faces and hands are protected by keypoints.** A missed or misplaced face keypoint
  can let a hood edge touch the face.

## Try-on video model (MagicTryOn): not run

The obvious next candidate was a video try-on model, which is trained to put a given
garment onto a moving body. Research turned up these options:

- **MagicTryOn** (github.com/vivoCameraResearch/Magic-TryOn, Wan2.1-I2V-14B based): the
  only one with released weights, a script for your own videos, and a mask that draws a
  shoulder→wrist sleeve band.
  - Licence: CC BY-NC-SA 4.0, **non-commercial**.
  - It does one garment per pass: tops, bottoms or dresses.
  - Preprocessing needs garment line art (AniLines), SCHP + OpenPose, and DensePose
    (detectron2).
- **CatV2TON:** only evaluates on the ViViD and VVT datasets; no script for your own
  videos.
- **DreamVVT, 3DV-TON:** no usable code released.

The weights are downloaded on hoopoe (`~/models/MagicTryOn_14B_V1`, 47 GB). **Installing
and running its code was blocked by this session's safety controls** (third-party code),
so it has not been tried. Given the garment-mask result, a try-on model is now an
upgrade path, not a requirement. It would let a user pick an exact garment image, which
the prompt cannot do.

## Recommendation and next steps

**Use D-gray-1.3B with per-person garment masks (`--mask people`):**
- every person is parsed and masked in their own crop;
- one VACE 1.3B pass over each 81-frame window, dressing everyone at once;
- composite back into the original only inside the editable area.

D-anchored2 (a second keyframe from a back view) helped with the frame-level mask. With
per-person masks gray mode was already as good, so it is optional.

It costs about 2 s/frame on one RTX 5090 at 832×480, so roughly 1 minute of compute per
second of 24 fps video. That means offline processing, not live.

Next, in order of expected payoff:

1. **Upper-back and shoulder coverage.** Two anchors still leave an off-shoulder
   neckline with 1.3B. Options, in order of cost:
   - Make the "least skin" keyframe check stricter on shoulders, and anchor more back
     frames (three or four instead of one).
   - Use 14B anchored2 only for shots where back skin is detected. It covered the whole
     back.
   - A try-on model, which is trained on whole garments.
2. **Leave clothing that is already fine alone.** Repaint only the garment that has skin
   to cover: the top if the arms are bare, the trousers if the legs are bare. This stops
   khaki trousers turning black.
3. **Make per-person outfits (option E) worth it.** It works, but:
   - **Flicker:** fix the moving crop by using one fixed crop per person per shot.
   - **Colours:** read each person's outfit with a small VLM instead of median colours.
     The tennis polo came out cyan.
   - **Cost:** batch several people into one pass where their crops overlap.
4. **Track people with SAM 2** instead of detecting them each frame, so people who are
   briefly occluded or missed by pose keep their mask.
5. **Long videos.** Detect shots, then run overlapping 81-frame windows. Reuse the same
   prompt and seed (or anchor frame) across a shot so the outfit does not drift between
   windows.
6. **Exact garment choice.** Use MagicTryOn (non-commercial) if the code can be approved
   to run. VACE 1.3B reference images did not work for this: they blend into everyone's
   clothes. The 14B model may tie them to one person better; untested.

## Reproduce

On hoopoe, in `~/filter-eval` (code synced from this folder):

Recommended pipeline, one clip:

```bash
.venv/bin/python -m modesty.prepare --clip data/DAVIS/JPEGImages/480p/lindy-hop --mask people
```

```bash
.venv/bin/python -m modesty.run --clip data/DAVIS/JPEGImages/480p/lindy-hop --option D --vace-mode gray --mask people
```

```bash
.venv/bin/python -m modesty.evaluate --clip data/DAVIS/JPEGImages/480p/lindy-hop
```

`report/demo.mp4` is a 15-second demo of all three clips in three panels: original, this
setting, and option E.

Dress code (men: shirt and trousers; women: headscarf, only face and hands):

```bash
.venv/bin/python -m modesty.run --clip data/DAVIS/JPEGImages/480p/lindy-hop --option D --vace-mode draft --mask people --rules gendered
```

Per-person outfits (option E):

```bash
.venv/bin/python -m modesty.run --clip data/DAVIS/JPEGImages/480p/lindy-hop --option E --mask people
```

Two anchors (an extra keyframe from a back view):

```bash
.venv/bin/python -m modesty.run --clip data/DAVIS/JPEGImages/480p/lindy-hop --option D --vace-mode anchored2 --mask garment
```

Extra flags tried: `--closed-back` (closed-back prompt) and `--refine 1` (repaint the
remaining skin). Neither is recommended.

All baselines:

```bash
CLIPS="tennis dance-twirl lindy-hop" GPU=0 ./run_all.sh
```

14B weights: `--vace-size 14B` (fp8) or `--vace-size 14B-bf16`. The weights are fetched
with the resumable `fetch_hf.sh`, because the `hf` client stalls on hoopoe.

Per-clip outputs are copied into `report/`:
- a contact sheet (`*-sheet.jpg`);
- an 8-frame temporal strip (`*-strip.jpg`);
- a side-by-side video (`*-compare.mp4`);
- the scores (`*-metrics.json`).
