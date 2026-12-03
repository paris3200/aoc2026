import run from "aocrunner";
import { Grid, type Point } from "../utils/grid.js";

const DEBUG = true;
const TESTS_ONLY = false;

const log = (...args: unknown[]) => {
  if (DEBUG) console.log(...args);
};

const parseInput = (rawInput: string) => {
  return rawInput;
};

const countTreeSquares = (map: Grid): number => {
  // Given a point {x, y} a square exists if
  // point 2 with {x=x, any y greater than point1.y}
  // side = point2y - point1.y
  // point 3 with {x=point1x+side, y}
  // point 4 with {x=point1x+side, point1.y+side}
  let treePoints = map.findAll("#");
  let count = 0;

  for (const point1 of treePoints) {
    for (const treePoint of treePoints) {
      let point2: Point;
      let point3 = false;
      let point4 = false;
      let side = 0;
      if (treePoint.y > point1.y && treePoint.x === point1.x) {
        point2 = { x: treePoint.x, y: treePoint.y };
        side = point2.y - point1.y;

        if (map.get({ x: point1.x + side, y: point1.y }) === "#") {
          point3 = true;
        }
        if (map.get({ x: point1.x + side, y: point1.y + side }) === "#") {
          point4 = true;
        }
        if (point3 && point4) {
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
  const input = parseInput(rawInput);

  return;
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
      // {
      //   input: ``,
      //   expected: "",
      // },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: TESTS_ONLY,
});
