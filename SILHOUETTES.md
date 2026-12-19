# SILHOUETTES — outline underlays for SLINGLINE hero vehicles (r2)

Numerical reference data only: real-world dimension ratios of real aircraft / vessels,
turned into normalised polygon point lists. Not a copy of any artwork.
Coordinates: x = 0.0 (nose/bow) to 1.0 (tail/stern), y = 0.0 (top) to 1.0 (bottom),
in the vehicle's own bounding box, side profile unless noted. Draw the outer
shape by connecting these points in order; keep proportions when scaling.

## 1. High-wing single-prop bush plane (reference class: DHC-2 / Cessna 185 type)
Real ratios: length 9.2 m, wingspan 14.6 m, fuselage depth ~1.9 m at cabin,
propeller diameter ~2.6 m (about 0.28 of length). Wing chord ~1.6 m
(about 0.17 of length) — the wing is NOT larger than the fuselage depth by
much in profile, and it must not sweep back dramatically.

### Fuselage outline (side profile, one continuous line, nose at left)
[0.02,0.46] [0.05,0.36] [0.12,0.30] [0.22,0.26] [0.34,0.24] [0.52,0.24]
[0.68,0.27] [0.82,0.30] [0.93,0.28] [0.99,0.30] [0.99,0.40] [0.90,0.44]
[0.78,0.50] [0.60,0.56] [0.40,0.58] [0.22,0.56] [0.10,0.52] [0.04,0.50]
Key rules:
- One unbroken spine line from nose to tail; the fuselage never kinks or
  folds at the wing. Belly line is a gentle single curve.
- Cabin window band sits at x 0.30–0.52, y 0.27–0.40.
- Tail fin rises at x 0.86–0.99 up to y 0.10; horizontal tail at x 0.88–1.0, y ~0.44.

### Wing (side profile: a shallow, almost straight slab on top of the cabin)
Root leading edge [0.30,0.24], root trailing edge [0.47,0.26], thickness ~0.035.
In 3/4 chase view: wing is a rectangle-ish plank spanning left-right,
span:chord about 9:1 per side panel, dihedral ~2 degrees, NO large
swept-back triangle. Wing width (chord) on screen must stay clearly
smaller than fuselage length — roughly 0.17 of it.

### Propeller
A vertical disc/ellipse centred at the nose [0.02,0.42], diameter ~0.30 of
fuselage length (in profile height ~0.55 of the bounding box height),
drawn as a translucent blurred disc plus 2 blade streaks and a spinner cone.
It is a disc at the nose, never a separate floating shape.

### Landing gear
Two main legs: short angled struts from belly at x 0.34 and a spreader bar,
wheels at y ~0.92, wheel diameter ~0.10 of length. Tail wheel small at x 0.94, y ~0.66.
Struts are thin straight lines belly->axle; no long spindly crossed legs.

## 2. Small work / supply vessel (trawler / supply boat, bow at right in cover shot)
Real ratios: length ~24 m, beam ~7 m, hull depth ~2.8 m, freeboard ~1.6 m.
The hull is a boat shape: bow tapers, stern is fuller but rounded,
deck line and hull bottom share ONE perspective.

### Hull outline (side profile, bow at right)
Deck line: [0.02,0.38] [0.30,0.36] [0.62,0.35] [0.84,0.33] [0.97,0.28] (bow tip, raised)
Bow curve down: [1.00,0.34] [0.97,0.48] [0.90,0.60]
Bottom line (gentle keel curve): [0.78,0.68] [0.50,0.72] [0.22,0.70] [0.06,0.62]
Stern: [0.01,0.52] [0.01,0.42] close.
Key rules:
- Bow (right end) is visibly pinched/tapered in plan AND profile: the deck
  narrows toward the bow; never a flat rectangular barge slab.
- Deck and hull use the same vanishing direction; the deck edge line and
  the waterline converge consistently.
- In 3/4 view the far deck edge is a scaled copy of the near edge
  (same taper), offset up — not a different angle.

### Superstructure (integrated, not a pasted box)
Wheelhouse block sits at x 0.58–0.80, rising from the deck as a trapezoid
that leans with the hull: front face raked back ~10 degrees, roof line
parallel to deck line, base wider than top. A short mast + working light
at its top. Funnel/exhaust stack just behind it at x 0.52–0.58.
The working deck (where the brass drop ring sits) is the open flat area
at x 0.08–0.50 on deck, with low bulwark rails along both deck edges.

### Drop ring
Brass ring flat ON the working deck, drawn as an ellipse in the deck's
own perspective (same foreshortening as the deck), centred ~[0.28,0.40].

## Distortion checklist (use at every screenshot review)
- Wing chord vs fuselage length ~0.17, no giant swept wing, spine unbroken.
- Prop disc at the nose, diameter ~0.3 of length.
- Ship bow tapered, deck/hull perspective matched, cabin trapezoid raked
  and seated into the hull, ring ellipse matches deck perspective.
