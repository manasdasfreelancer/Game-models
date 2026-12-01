# ARJUN “KĀL” RAO — Character Concept & 3D Production Brief

> **Status:** Original character-design specification / concept handoff  
> **Project use:** Premium cinematic third-person battle royale  
> **Design intent:** A grounded, unmistakably original Indian action-game lead. The brief defines a consistent neutral A-pose turnaround and implementation targets; it is not itself a finished sculpt, texture set, or rig.

## Character snapshot

**Name:** Arjun Rao  
**Call sign:** Kāl (used sparingly, never as a costume motif)  
**Age:** 38  
**Height:** 180 cm  
**Build:** Athletic, broad through the shoulders, with natural proportions and visible functional strength—not a bodybuilder.  
**Origin:** Pune, Maharashtra; a former civilian emergency-response logistics coordinator turned independent fixer.  
**Presence:** Quiet authority. He makes eye contact, listens before speaking, and never performs menace for the room. His danger comes from composure and economy of movement.

Arjun is a wholly fictional character. His facial construction, styling, history, and clothing are independently specified here; do not use a real person, actor, celebrity, or existing character as a likeness or visual source.

## Identity and face

Create a memorable, asymmetrical, mature Indian face with a distinctive silhouette and no celebrity resemblance. Use the same head and facial proportions for every view and expression.

- Slightly long oval face, broad temples, defined but naturally softened jaw, and a subtle left-right difference in cheek fullness.
- Deep-set dark-brown eyes beneath a heavier right brow; calm, alert gaze. Keep the expression neutral and self-possessed, not snarling.
- Straight nose with a small healed deviation at the bridge; restrained under-eye creasing and a faint, short scar through the outer right eyebrow.
- Thick black hair, naturally wavy and rugged, brushed back loosely with a few irregular strands. No sharp barber pattern or glossy sculpted quiff.
- Dense, carefully maintained moustache joined to a short full beard; slightly uneven cheek line and a few scattered greys at the chin.
- Medium warm-brown skin. Preserve pores, fine lines, mild sun variation, subtle pigmentation, and natural facial asymmetry. Avoid beauty retouching, waxiness, perfect bilateral symmetry, or exaggerated ethnic markers.
- Optional identity cue: a tiny old nick at the left ear rim. Do not add religious or regional symbols as shorthand.

## Outfit and equipment

### Shirt

A deep charcoal, premium cotton-twill button shirt, tailored but easy to move in. Matte finish, subtle weave, natural creasing at the elbows and waist, and restrained tonal stitching. Two functional chest pockets with low-profile flaps; one is slightly compressed from wear. Collar open by one button. Sleeves rolled to just below the elbows in uneven, believable rolls. No logos, conspicuous embroidery, camouflage, or ornamental trim.

### Trousers and belt

Blackened graphite tactical trousers with a clean civilian silhouette: articulated knees, discreet seam panels, one slim utility pocket on the right thigh, and reinforced seat. Keep pocket volume low so the silhouette reads tailored rather than paramilitary. Matte black belt with a simple brushed dark-metal rectangular buckle; no insignia.

### Accessories

- Original wristwatch on the left wrist: compact rectangular gunmetal case, charcoal dial, plain dark strap, tiny amber seconds marker. No brand name or recognizable luxury-watch silhouette.
- One understated, smooth dark-silver ring on the right ring finger.
- No chains, visible weapons, badges, religious jewelry, or other signature accessories.

### Boots

Premium black leather ankle boots with a practical low-profile sole, understated speed hooks, fine creasing, lightly scuffed toe edges, and realistic leather grain. Keep the boots functional and quiet, not oversized or futuristic.

## Neutral turnaround: shared requirements

Produce **front, right-side profile, and back** views of the exact same character, with consistent anatomy, garment construction, hair, accessories, and material values. Neutral relaxed A-pose: feet shoulder-width, torso upright, arms lowered diagonally about 30 degrees from the body, elbows softly unlocked, palms facing inward, fingers relaxed and separated enough for rigging. No weapon, action pose, dramatic perspective, or cropped extremities.

Use a 1:8 head-to-body proportion target and plausible human anatomy. Keep shoulder width, hand size, head shape, sleeve rolls, trouser seams, and boot proportions consistent between views. Camera at mid-torso height with orthographic or long-lens-equivalent framing; avoid perspective distortion. Place views side by side on a plain neutral-gray background, with even studio illumination and a subtle ground contact shadow. Include a small height guide at 180 cm. Use a clean silhouette and no props that obscure the outline.

### Front view

Show the open collar, naturally irregular beard and moustache, eyebrow nick, two low-profile shirt pockets, rolled sleeves, watch on the **left** wrist, and ring on the **right** hand. Shirt hem sits cleanly over the belt line. Keep the hands visible and relaxed. The shirt should read as fitted through the shoulders but not tight across the chest.

### Right-side profile

Show the bridge-of-nose deviation, brow and nose profile, modest hair volume, beard length, natural neck-to-shoulder transition, shirt side seam, restrained thigh-pocket depth, and boot profile. Preserve a neutral head position and avoid a heroic chin-up angle.

### Back view

Show the same hairline and natural hair texture, shirt yoke, shoulder-blade drape, center-back seam, realistic folds at the waist, trouser seat and rear pockets, belt, and boot backs. No logo, emblem, hidden harness, or new accessory. Maintain the same arm angle and stance as the front.

## Materials and rendering direction

AAA photoreal character-art target with physically based materials and restrained cinematic contrast. Use soft key/fill/rim lighting that preserves face readability and dark-clothing separation. Ensure the charcoal shirt remains distinguishable from black trousers and boots in shadow. Skin should use layered, natural roughness variation and subtle subsurface scattering; facial detail must remain plausible at gameplay distance. Fabric weave, seam thickness, leather grain, and metal response should scale correctly. Avoid crushed blacks, excessive bloom, teal-orange grading, wet-look skin, fashion-editorial posing, and over-sharpened pores.

Suggested material groups: skin, scalp hair, facial hair, shirt, shirt buttons, trousers, belt, buckle, boots, watch case, watch face/strap, ring. Keep metal roughness distinct from leather and cloth. Use authored roughness variation rather than noisy surface damage.

## Game-ready modeling and rig handoff targets

These are practical targets for a high-quality hero asset and should be adapted to the project’s engine and platform budget.

- Deliver a clean, deformation-friendly quad-based body and clothing mesh, with separate, well-named material slots and no intersecting shells visible at the intended camera distance.
- Hero LOD target: approximately **70k–100k triangles** including clothing and accessories; author sensible lower LODs after silhouette review. Hair may use groom cards or a project-standard real-time hair solution.
- Neutral A-pose mesh, centered on the character origin, facing project forward (+Y or agreed engine convention), feet on ground plane, real-world scale in centimeters, and applied transforms.
- UVs: non-overlapping within each material set except approved mirrored regions; reserve face and hands for sufficient texel density. Pack consistently and document any mirrored details.
- Skeleton-ready anatomy: separate fingers, usable shoulder and hip loops, sufficient elbow/knee topology, clean neck/jaw transition, and facial topology suitable for blendshapes or the project’s facial system.
- Rig support: root, pelvis, spine, chest, neck, head, clavicles, upper/lower arms, hands and fingers, thighs, calves, feet, and toes. Add facial controls or blendshape targets for blink, gaze, brows, jaw, and phonemes as required. Test shoulder lift, elbow flex, wrist rotation, crouch, run, and weapon-hold poses before approval.
- Clothing should deform with the body; rolled sleeves, shirt tails, belt, watch, ring, and boots should be modeled or attached in a way that avoids clipping during locomotion. Identify any parts intended for secondary motion.
- Deliver source scene plus engine interchange files (such as FBX), packed textures, naming convention, scale/orientation note, material map legend, and LOD/collision notes. Do not claim engine readiness until the asset has been imported and deformation-tested in the target project.

## Palette guide

| Element | Suggested base | Treatment |
| --- | --- | --- |
| Shirt | `#242527` | Deep charcoal, matte cotton twill |
| Trousers | `#171819` | Graphite-black, slightly more textured |
| Boots / belt | `#111213` | Black leather, subdued highlights |
| Skin | Warm brown, artist-authored | Natural tonal variation; do not flatten to one swatch |
| Watch / ring | `#4A4B4A` | Brushed dark metal; small restrained amber watch accent |
| Background | `#777777` | Neutral gray, non-distracting |

## Image-generation / concept-art prompt

> Create an original, photoreal AAA game character turnaround sheet of Arjun “Kāl” Rao, a fictional 38-year-old Indian man, 180 cm, athletic and naturally strong with realistic proportions. Unique mature face: slightly long oval shape, broad temples, naturally defined jaw, deep dark-brown eyes, subtly heavier right brow, tiny healed nick through outer right eyebrow, slight healed deviation at nose bridge, warm-brown skin with realistic pores and subtle imperfections, thick naturally wavy black hair brushed loosely back, maintained short full beard and moustache with a few chin greys. Calm observant expression, charismatic but understated, no resemblance to any real person or existing character. He wears a premium matte deep-charcoal cotton-twill button shirt with open collar, two restrained flap pockets, sleeves rolled below elbows, dark graphite tailored tactical trousers with discreet articulated knees and one low-profile right-thigh pocket, plain black belt, premium black leather ankle boots. Compact original rectangular gunmetal watch with charcoal dial and tiny amber seconds marker on left wrist; simple dark-silver ring on right ring finger. Neutral relaxed A-pose, front view, right-side profile, back view, same identity and exact clothing details across views, full body and feet visible, orthographic camera, studio-neutral gray background, small 180 cm height reference, physically plausible anatomy, clean rig-friendly silhouette, soft even cinematic studio light, realistic PBR material response, natural skin and fabric detail, no weapons, no logos, no text, no dramatic pose, no celebrity likeness, no existing movie costume, no exaggerated muscles, no plastic skin.

**For production:** use generated images only as concept references. Have an artist verify anatomy, side/back continuity, hand construction, garment seams, and likeness originality before sculpt or modeling approval.

## Review checklist

- [ ] Face reads as one specific original person in all three views.
- [ ] No recognizable actor, celebrity, game character, costume, logo, or signature accessory has been copied.
- [ ] Front/side/back construction and accessory placement agree exactly.
- [ ] Neutral A-pose is symmetrical in stance and suitable for rigging, while the face remains naturally asymmetrical.
- [ ] Character reads clearly against the background; dark garments remain separated by value and material.
- [ ] Hands, fingers, boots, and head are fully visible; no weapon or prop masks the silhouette.
- [ ] Realistic proportions and skin detail hold up without looking airbrushed or over-modeled.
- [ ] Mesh, UVs, textures, rig, and engine deformation are separately validated before calling the asset production-ready.
