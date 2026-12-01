import run from "aocrunner";

const TESTS_ONLY = false;

const parseInput = (rawInput: string) => {
  const containerIds = rawInput
    .split("\n")
    .filter((line) => line.trim().length > 0);
  const counts = new Map<string, number>();

  for (const id of containerIds) {
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return counts;
};

const part1 = (rawInput: string) => {
  const counts = parseInput(rawInput);

  const mostCommon = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const product = mostCommon.reduce((acc, [key]) => acc * Number(key), 1);

  return product.toString();
};

const part2 = (rawInput: string) => {
  const counts = parseInput(rawInput);

  const leastCommon = Array.from(counts.entries())
    .sort((a, b) => a[1] - b[1])
    .slice(0, 3);

  const product = leastCommon.reduce((acc, [key]) => acc * Number(key), 1);

  return product.toString();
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
