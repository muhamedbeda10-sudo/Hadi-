# A scene for the way in

What a factory makes, being made, behind the page where people sign in (`Entrance`). The rules are the same in every application and only the work differs. Look here first:

| The factory makes | Scene |
|---|---|
| Storage racks, uprights, beams, anything roll formed | `import("hadi-ui/scenes/racks")` |
| Transformers | `import("hadi-ui/scenes/transformers")` |
| Something else | A file of the application's own, as below. A factory with a second application, or a trade others share: propose it for Hadi, so that it is written once |

## The story first

Write it in one sentence before any code: **what comes in, what is done to it, how it leaves.** Then hold it to these:

- **The factory's own work, in its own order.** Somebody from the floor recognises the machine and the piece. Look at photographs of the plant, not at pictures of factories.
- **One round of 10 to 15 seconds, and its end is its beginning.** What is done rides out while the next comes in.
- **Nothing appears or goes in sight.** It comes out of a machine, down from a crane from above the picture, or along a belt that is longer than it. At the side, stock may stand up on its plinth while the eye is on the middle.
- **One thing at a time in the middle,** and quiet stock around it.
- **No name, no number, no sign of a customer.** Whoever is not signed in sees it.
- **It says nothing about today:** no state, no figure.

## As it is written

```ts
// scene.ts, in the application, by itself: what it imports is fetched with it, and nothing else may import it.
import { belt, box, evenly, joined, machine, move, ON_BELT, scene, soft, span, turned } from "hadi-ui/scene";

const ROUND = 12;
// Shapes are made once, out here.
const COIL = turned([[0.4, 0], [0.7, 0], [0.7, 1.5], [0.4, 1.5], [0.4, 0]]);
const CORE = joined([
  [box(3.3, 0.4, 0.6), move(0, 0.2, 0)],
  [box(0.5, 1.6, 0.5), move(-1.2, 1.2, 0)],
  [box(0.5, 1.6, 0.5), move(1.2, 1.2, 0)],
]);

/** Where the core is, `s` seconds after it set out: it rides in, stands from 2.5 to 9, and rides out for the first two seconds of the next round too. */
const along = (s: number) => -19 * (1 - soft(span(s, 0, 2.5))) + 28 * span(s, 9, 14) ** 2;

export default scene({
  round: ROUND,
  held: 7, // the second that stands where nothing may move: the piece is whole
  draw(t, put) {
    machine(put, { long: 4.6, high: 3.7, wide: 2.7 }, move(-19, 0, 0));
    belt(put, t, { from: [-17, 0, 0], long: 45, speed: evenly(1.6, ROUND) });
    // This round's, and the one of the round before that still rides out
    for (const s of [t, t + ROUND]) {
      if (s > 14) continue;
      put(CORE, "steel", move(along(s), ON_BELT, 0));
      // A coil comes down on each limb, from above the picture
      [-1.2, 1.2].forEach((limb, i) => {
        const down = soft(span(s, 3 + i, 4.4 + i));
        if (down > 0) put(COIL, "warm", move(along(s) + limb, ON_BELT + 0.4 + 18 * (1 - down), 0));
      });
    }
  },
});
```

- **`x`** runs along the line, **`y`** up, **`z`** towards whoever looks. The picture shows about 10 to each side of the middle, and what is done rides out along `x`, away from the form. The floor is at 0.
- **Shapes:** `box`, `turned` (a lathe: drums, coils, rolls), `folded` (a roll former: sheet along a line of points), `joined` and `many` (several as one). **Ready parts:** `belt`, `machine`, `crane`, `wheel`, `plinth`.
- **What it is made of:** `main` (the application's own colour), `deep`, `warm`, `card`, `steel`, `light`, `rubber`. No colour is written in a scene, so it suits every brand, the light and the dark.
- **Time:** `span(t, from, to)` runs from 0 to 1 between two seconds; `soft` sets off and arrives gently, `settle` comes down with a small bounce.
- **Light to draw:** below 200 calls of `put` and 150,000 triangles at any second. `joined` makes one of what moves together and has one colour. A box with `0` as its last number has sharp edges and 12 triangles; a round one has 588.

## The transformer line, as the example

`src/scene/transformers.ts` in the Hadi repository (in the package it is built, not readable). Its sentence: a core comes out of the machine, three coils jump on it, the crane lowers the tank and the lid, it turns once and rides out while the next core sets out.

| Second | What happens | How |
|---|---|---|
| -1.6 to 1.7 | The core rides in; it sets out before the last round ends | `comes(t)`, drawn at the end of the round too |
| 1.3 to 3.4 | Three coils, 0.62 apart, jump in an arc and are pressed a little as they land | `span`, `Math.sin(k * Math.PI)`, `grow` |
| 3.3 to 4.1 | The upper yoke comes down | `settle` |
| 3.7 to 9.7 | The crane fetches the tank, then the lid | one line for the trolley and one for the hook, and the piece follows the hook |
| 9.3 to 10.8 | It turns once; a ring runs over the floor | `turn(soft(span(…)) * 2 * Math.PI)`, `ring` |
| 9.9 to 10.9 | At the side a new tank stands up on its plinth (the lid at 5) | `settle`, `grow` |
| 10.9 on | It rides out, and through the first seconds of the next round | `away`, drawn at the beginning of the round too |

## Before it goes out

1. **Stand at one second:** `<Entrance moment={4} …>`. Look at eight or ten of them, at the last and the first beside each other, in the light and the dark, on a phone, and with the form on the other side (Arabic).
2. **Watch two whole rounds** and look for what jumps, appears or goes through something else.
3. **See it without the scene:** the logo stands there and people sign in.
4. A test browser without a graphics card shows the logo and not the scene; that is right.
