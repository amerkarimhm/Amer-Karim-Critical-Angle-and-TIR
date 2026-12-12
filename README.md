# Amer Karim — Total Internal Reflection and the Light Fibre

Whether a ray turns back inside the medium, how far it bends when it does get out, the refractive index of a
medium from the speed of light in it, and the angle a fibre's core and cladding allow. Written for Thanawiya
Amma physics, where the same boundary is asked about from three directions: the ray, the index, and the fibre.

Live page: <https://amerkarimhm.github.io/Amer-Karim-Critical-Angle-and-TIR/>

Repo: <https://github.com/amerkarimhm/Amer-Karim-Critical-Angle-and-TIR>

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## Scope, and the page it points at

The critical angle itself, apparent depth and light crossing into another medium are already covered in depth by
[Amer Karim's Optics Calculator](https://amerkarim8.github.io/Amer-Karim-Optics-Calculator/) on another of the
accounts. This page therefore keeps a **short recap** of the critical angle with the two angles a student needs
(glass to air and water to air) and a link to that calculator, and spends its own space on the parts the
calculator does not do:

- **The ray's path**, with the deviation it picks up, and total internal reflection reported as such rather
  than as a made-up refraction angle.
- **The index from the speed of light** in the medium.
- **The fibre**, whose core and cladding decide the angle past which every ray stays inside.

## What it does

- **A ray at the boundary.** Angle of incidence and both indices give the angle the ray leaves at and how far
  it bent. Past the critical angle it reports total internal reflection with no refraction angle printed at all.
  Right at the critical angle the ray still grazes out at ninety degrees, which is the case a student is most
  likely to get wrong.
- **The refractive index from a speed.** n = c / v, with a refusal for anything at or above the speed of light
  in vacuum.
- **A fibre.** Core and cladding give the angle past which every ray stays inside the core, which is the whole
  idea of an optical fibre.
- **The recap.** sin c = n2 / n1, only when light leaves the denser medium, with glass to air at 41.81 degrees
  and the honest answer that air to glass has no critical angle at all.

## The physics, written down so the code can be checked against it

| Quantity | Relation |
| --- | --- |
| refractive index from speed | n = c / v |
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

1. the refractive index from the speed of light, including water and the vacuum, and the check that the library
   carries no apparent-depth route now that the optics calculator owns it
2. the critical angle the library computes, which the ray and the fibre both need: glass, water and diamond
3. the boundary where there is no critical angle at all, including two equal indices
4. a ray that gets out, and the deviation it picks up, including a ray down the normal
5. total internal reflection past the critical angle, and the grazing case at it
6. the angle a fibre accepts, and its refusal when the cladding is denser than the core
7. what the tool refuses instead of guessing: zero or impossible speeds, a missing index, an incidence of ninety
   degrees or below zero
8. the library on its own in a bare context with no module around it, the page wired to the functions it
   actually calls, the recap linking to the optics calculator, and a check that no unit is printed outside its
   number's span

CI runs the suite on Node 18, 20 and 22, syntax-checks the library, and checks that the page still loads
`lib.js` and still calls the library.

## Files

- `lib.js` — the index relation, the critical angle, the ray and the fibre. No DOM, usable from Node.
- `index.html` — the page. Arabic right to left, with every Latin and numeric value isolated in its own
  left-to-right span, and the unit inside that span so it can never be reordered.
- `test/critical-angle.test.mjs` — the suite.

## Licence

MIT, Amer Karim, 2026.