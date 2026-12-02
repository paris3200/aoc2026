import run from "aocrunner";

const DEBUG = false;
const TESTS_ONLY = false;

const log = (...args: unknown[]) => {
  if (DEBUG) console.log(...args);
};

const COLOR_POSITION: Record<string, number> = {
  r: 1,
  o: 2,
  y: 3,
  g: 4,
  b: 5,
  v: 6,
};

const COLORS = Object.keys(COLOR_POSITION);
const COLOR_COUNT = COLORS.length;

const parseInput = (rawInput: string) => rawInput;
const countColor = (program: string, color: string): number => {
  let count = 0;
  for (const instruction of program) {
    if (instruction === color) count++;
  }
  return count;
};

const distanceBetween = (fromColor: string, toColor: string): number => {
  let delta = COLOR_POSITION[toColor] - COLOR_POSITION[fromColor];
  // Behind us in the cycle: wrap around into the next cycle.
  if (delta < 0) delta += COLOR_COUNT;
  // Same color: the robot must travel a full loop.
  if (delta === 0) delta = COLOR_COUNT;
  return delta;
};

const part1 = (rawInput: string) => {
  const program = parseInput(rawInput);
  let currentColor = "r";
  let totalDistance = 0;
  for (const targetColor of program) {
    totalDistance += distanceBetween(currentColor, targetColor);
    currentColor = targetColor;
  }

  return totalDistance.toString();
};

// From any color, the farthest *other* color is the one just behind it in the
// cycle (distance 5), then the one behind that (4), and so on. Using up every
// copy of the current color first (distance 6 each), then stepping backwards,
// means the greedy order is always red, then the cycle in reverse.
const REARRANGED_ORDER = ["r", "v", "b", "g", "y", "o"];

const part2 = (rawInput: string) => {
  const program = parseInput(rawInput);
  const rearrangedProgram = REARRANGED_ORDER.map((color) =>
    color.repeat(countColor(program, color)),
  ).join("");

  log("Program: ", program);
  log("Rearranged program: ", rearrangedProgram);
  return part1(rearrangedProgram);
};

run({
  part1: {
    tests: [
      {
        input: "obbvb",
        expected: "16",
      },
      {
        input: "roygbv",
        expected: "11",
      },
      {
        input: "vbgyor",
        expected: "30",
      },
      {
        input: "vvvvvv",
        expected: "35",
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: "rybryb",
        expected: "32",
      },
      {
        input: "vrvbvg",
        expected: "33",
      },
      {
        input: "groovyyoyo",
        expected: "55",
      },
      {
        input: "roygbvroygbvroygbv",
        expected: "103",
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: TESTS_ONLY,
});
