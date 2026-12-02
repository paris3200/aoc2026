import run from "aocrunner";

const DEBUG = true;
const TESTS_ONLY = true;

const log = (...args: unknown[]) => {
  if (DEBUG) console.log(...args);
};

const parseInput = (rawInput: string) =>
  rawInput
// .split("\n")
// // Drop blank lines, or the trailing newline becomes a fake ID 0.
// .filter((line) => line.trim().length > 0)
//
const part1 = (rawInput: string) => {
  const program = parseInput(rawInput);
  let total_distance_traveled = 0

  log(program)
  const waypoint_indexs: Record<string, number> = {
    r: 1,
    o: 2,
    y: 3,
    g: 4,
    b: 5,
    v: 6
  } as const;

  let current_position_index = 1
  for (const waypoint of program) {
    log("Processing waypoint...", waypoint)

    const next_waypoint_index = waypoint_indexs[waypoint]
    log("Going to: ", next_waypoint_index)

    let distance = next_waypoint_index - current_position_index
    if (distance < 0) {
      distance += 6;
    }
    if (distance == 0) {
      distance = 6;
    }
    total_distance_traveled += distance
    current_position_index = next_waypoint_index

    log("Distance: ", distance)
  }

  return total_distance_traveled.toString();
};

const part2 = (rawInput: string) => {
  const input = parseInput(rawInput);

  return;
};

run({
  part1: {
    tests: [
      {
        input: 'obbvb',
        expected: "16",
      },
      {
        input: 'roygbv',
        expected: "11",
      },
      {
        input: 'vbgyor',
        expected: "30",
      },
      {
        input: 'vvvvvv',
        expected: "35",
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
