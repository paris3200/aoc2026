import run from "aocrunner";

import { Grid, pointKey, type Point } from "../utils/grid.js";

const DEBUG = true;
const TESTS_ONLY = false;

const log = (...args: unknown[]) => {
  if (DEBUG) console.log(...args);
};

const parseInput = (rawInput: string): Grid[] => {
  const gridStrings = rawInput.split("\n\n");
  return gridStrings.map((gridString) => Grid.fromInput(gridString));
};

const stepsToShelter = (grid: Grid, start: Point): number => {
  const queue: Point[] = [start];
  const distance = new Map<string, number>([[pointKey(start), 0]]);

  while (queue.length > 0) {
    const point = queue.shift();
    if (point === undefined) throw new Error("Queue was empty");
    const currentDistance = distance.get(pointKey(point));
    if (currentDistance === undefined)
      throw new Error(`No distance recorded for ${pointKey(point)}`);
    if (grid.get(point) === "S") {
      return currentDistance;
    }

    const neighbors = grid
      .neighbors(point)
      .filter((point) => grid.get(point) !== "#");

    for (const neighborPoint of neighbors) {
      if (!distance.has(pointKey(neighborPoint))) {
        queue.push(neighborPoint);
        distance.set(pointKey(neighborPoint), currentDistance + 1);
      }
    }
  }
  throw new Error(`No shelter found for robot at ${pointKey(start)}`);
};

const part1 = (rawInput: string) => {
  return parseInput(rawInput)
    .map((grid) =>
      grid
        .findAll("@")
        .map((robot) => stepsToShelter(grid, robot))
        .reduce((sum, instructionCount) => sum + instructionCount, 0),
    )
    .reduce((product, count) => product * count, 1)
    .toString();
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
          ###################
          #@#...#@....#@....#
          #.#.#.#.###.#.#####
          #...#.#.#.#.#.#...#
          #.#####.#.#.#.#.#.#
          #....S#...#S#...#S#
          ###################
`,
        expected: "28",
      },
      {
        input: `
          ###################
          #@#...#@....#@....#
          #.#.#.#.###.#.#####
          #...#.#.#.#.#.#...#
          #.#####.#.#.#.#.#.#
          #....S#...#S#...#S#
          ###################

          #########################
          #@..#.#@....#@..#.#@....#
          #.###.#.#####.#.#.#####.#
          #.....#.#...#.#.#.#.#...#
          #####.#.#.###.###.#.#.###
          #....S#....S#....S#....S#
          #########################

          #########################
          #@..#...#@....#.#@......#
          #.#.#.#.#.#####.#.#.#####
          #.#...#.#.#.....#.#.....#
          #.#######.#.###.#.#####.#
          #...#...#.#...#.#.#...#.#
          #.#.#.###.###.#.#.###.#.#
          #.#....S#.....#S#...#..S#
          #########################
`,
        expected: "48384",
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
