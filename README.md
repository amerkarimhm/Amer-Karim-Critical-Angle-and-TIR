# Amer Karim — Critical Angle and Total Internal Reflection

Where the critical angle comes from, whether a ray actually turns back inside the medium, the refractive index
of a medium from the speed of light in it or from a real and apparent depth, and the angle a fibre's core and
cladding allow. Written for Thanawiya Amma physics, where the same boundary is asked about from three
directions: the angle, the ray, and the index.

Live page: <https://amerkarimhm.github.io/Amer-Karim-Critical-Angle-and-TIR/>

Repo: <https://github.com/amerkarimhm/Amer-Karim-Critical-Angle-and-TIR>

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **The critical angle.** Two refractive indices give the critical angle, its sine, and the plain statement of
  the relation. When light goes from the less dense medium to the denser one there is no critical angle at all,
  and the page says so in words instead of returning an impossible number.
- **A ray at the boundary.** The angle of incidence, both indices, and the page gives the angle the ray leaves
  at and how far it bent. Past the critical angle it reports total internal reflection, with no refraction
  angle printed rather than a made-up one. Right at the critical angle the ray still grazes out at ninety
  degrees, which is the case a student is most likely to get wrong.
- **The refractive index.** From the speed of light in the medium, or from a real and apparent depth, with the
  refusal that a deeper-looking image is not a refraction.
- **A fibre.** The core and the cladding give the angle past which every ray stays inside the core, which is
  the whole idea of an optical fibre.

## The physics, written down so the code can be checked against it

| Quantity | Relation |
| --- | --- |
| refractive index from speed | n = c / v |
| refractive index from depth | n = real depth / apparent depth |
| critical angle | sin c = n2 / n1, only when n1 > n2 |
| refraction | n1 sin i = n2 sin r |
| total internal reflection | i > c |

The only constant in the library is the speed of light in vacuum, 299792458 m/s.

## Two expectations of mine that were wrong

I wrote the grazing test at 41.81 degrees, which is the critical angle for glass to air rounded by hand. The
true value is 41.8103, so 41.81 sits just below it and the ray leaves at 89.80 degrees, not 90. The library was
right and my test was sloppy: the test now asks the library for the exact critical angle, checks that the ray
leaves at ninety degrees there, and separately checks that just below it the ray is nearly grazing.

I also wrote the page-wiring check so it flagged the correct pattern, a value and its unit inside one
left-to-right span, as a fault. The check now looks for the pattern that is actually wrong: a span that closes
before its unit, which is what made one cell read `J 8372` on another page of this project.

## Tests

```bash
npm test
```

Eight groups, no dependencies:

1. the refractive index from a speed and from a depth, including light in vacuum and water from its depths
2. the critical angle where it exists: glass, water and diamond, and the rule that the denser medium has the
   smaller critical angle
3. the boundary where there is no critical angle at all, including two equal indices
4. a ray that gets out, and the deviation it picks up, including a ray down the normal
5. total internal reflection past the critical angle, and the grazing case at it
6. the angle a fibre accepts, and its refusal when the cladding is denser than the core
7. what the tool refuses instead of guessing: zero or impossible speeds, a deeper apparent depth, an incidence
   of ninety degrees or below zero
8. the library on its own in a bare context with no module around it, the page wired to the functions it
   actually calls, and a check that no unit is printed outside its number's span

CI runs the suite on Node 18, 20 and 22, syntax-checks the library, and checks that the page still loads
`lib.js` and still calls the library.

## Files

- `lib.js` — the index relations, the critical angle, the ray and the fibre. No DOM, usable from Node.
- `index.html` — the page. Arabic right to left, with every Latin and numeric value isolated in its own
  left-to-right span, and the unit inside that span so it can never be reordered.
- `test/critical-angle.test.mjs` — the suite.

## Licence

MIT, Amer Karim, 2026.