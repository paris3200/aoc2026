import run from "aocrunner";
import { Grid } from "../utils/grid.js";

const TESTS_ONLY = false;

/**
 * Count grid-aligned squares with a tree at every corner.
 *
 *   pt1 ──side──▶ (pt1.x + side, pt1.y)
 *    │                    │
 *  side                 side
 *    ▼                    ▼
 *   pt2          (pt1.x + side, pt1.y + side)
 *
 * pt1 is the top-left corner and pt2 is a tree below it in the same column;
 * side is the distance between them. The other two corners are then fixed,
 * so they're checked with map.get() instead of searched for.
 *
 * Because pt2 must be below pt1, each square is only found from its top-left
 * corner, so it's counted once.
 */
const countTreeSquares = (map: Grid): number => {
  const treePoints = map.findAll("#");
  let count = 0;

  for (const pt1 of treePoints) {
    for (const pt2 of treePoints) {
      if (pt2.y > pt1.y && pt2.x === pt1.x) {
        const side = pt2.y - pt1.y;

        if (
          map.get({ x: pt1.x + side, y: pt1.y }) === "#" &&
          map.get({ x: pt1.x + side, y: pt1.y + side }) === "#"
        ) {
          count++;
        }
      }
    }
  }
  return count;
};

/**
 * Count squares tilted at an angle, with a tree at every corner.
 * (Grid-aligned squares are countTreeSquares' job.)
 *
 *   pt1 ──step──▶ pt2         step   = pt2 - pt1
 *    │             │          turned = step rotated 90°: { x: -step.y, y: step.x }
 *  turned        turned
 *    ▼             ▼          The other two corners are pt1 + turned and
 *   pt4 ◀──────── pt3         pt2 + turned.
 *
 * Only pairs where pt2 is right of AND below pt1 are tried. Going around a
 * tilted square, its four edges point down-right, down-left, up-left and
 * up-right, so exactly one edge passes this check and each square is counted
 * once. It also skips same-row and same-column pairs, which can't be tilted.
 */
const countRotatedTreeSquares = (map: Grid): number => {
  const treePoints = map.findAll("#");
  let count = 0;
  for (const pt1 of treePoints) {
    for (const pt2 of treePoints) {
      if (pt2.y > pt1.y && pt2.x > pt1.x) {
        const step = { x: pt2.x - pt1.x, y: pt2.y - pt1.y };
        const turned = { x: -step.y, y: step.x };
        if (
          map.get({ x: pt2.x + turned.x, y: pt2.y + turned.y }) === "#" &&
          map.get({ x: pt1.x + turned.x, y: pt1.y + turned.y }) === "#"
        ) {
          count++;
        }
      }
    }
  }

  return count;
};

const part1 = (rawInput: string) => {
  const map = Grid.fromInput(rawInput);
  return countTreeSquares(map).toString();
};

const part2 = (rawInput: string) => {
  const map = Grid.fromInput(rawInput);
  return (countTreeSquares(map) + countRotatedTreeSquares(map)).toString();
};

run({
  part1: {
    tests: [
      {
        input: `
          #...#
          .....
          .....
          .....
          #...#
        `,
        expected: "1",
      },
      {
        input: `
          .#..#
          .....
          .....
          .#..#
          .....
        `,
        expected: "1",
      },
      {
        input: `
          #..#
          .##.
          .##.
          #..#
        `,
        expected: "2",
      },
      {
        input: `
          #####
          #####
          #####
          #####
          #####
        `,
        expected: "30",
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `
          .#...
          ....#
          .....
          #....
          ...#.
        `,
        expected: "1",
      },
      {
        input: `
          #.###
          .##.#
          ##.##
          .#.#.
          .##.#
        `,
        expected: "5",
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: TESTS_ONLY,
});
