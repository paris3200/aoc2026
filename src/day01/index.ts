import run from "aocrunner";

const TESTS_ONLY = false;

const parseInput = (rawInput: string) =>
  rawInput
    .split("\n")
    // Drop blank lines, or the trailing newline becomes a fake ID 0.
    .filter((line) => line.trim().length > 0)
    .map(Number);

const countOccurrences = (ids: number[]) => {
  const countById = new Map<number, number>();

  for (const id of ids) {
    countById.set(id, (countById.get(id) ?? 0) + 1);
  }
  return countById;
};

/** Returns every ID ordered from most to least common. Ties keep input order. */
const idsByFrequency = (ids: number[]) =>
  Array.from(countOccurrences(ids).entries())
    .sort(([, countA], [, countB]) => countB - countA)
    .map(([id]) => id);

const multiply = (numbers: number[]) =>
  numbers.reduce((product, n) => product * n, 1);

const part1 = (rawInput: string) => {
  const mostCommonFirst = idsByFrequency(parseInput(rawInput));
  return multiply(mostCommonFirst.slice(0, 3)).toString();
};

const part2 = (rawInput: string) => {
  const mostCommonFirst = idsByFrequency(parseInput(rawInput));
  return multiply(mostCommonFirst.slice(-3)).toString();
};

run({
  part1: {
    tests: [
      {
        input: `57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76
`,
        expected: "186276",
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76
`,
        expected: "193050",
      },
    ],
    solution: part2,
  },
  trimTestInputs: false,
  onlyTests: TESTS_ONLY,
});
