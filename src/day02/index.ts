import run from "aocrunner";

const DEBUG = false;
const TESTS_ONLY = false;

const log = (...args: unknown[]) => {
  if (DEBUG) console.log(...args);
};

const parseInput = (rawInput: string) =>
  rawInput
const countChar = (str: string, targetChar: string): number => {
  let count = 0;
  for (const char of str) {
    if (char === targetChar) count++;
  }
  return count;
};

const distance = (currentPointIndex: number, nextPoint: string): number => {
  const waypoint_indexs: Record<string, number> = {
    r: 1,
    o: 2,
    y: 3,
    g: 4,
    b: 5,
    v: 6
  } as const;

  let distance = waypoint_indexs[nextPoint] - currentPointIndex
  if (distance < 0) {
    distance += 6;
  }
  if (distance == 0) {
    distance = 6;
  }
  return distance
}

const furtherestPoint = (currentPoint: string, pointsRemaining): string => {
  const waypoint_indexs: Record<string, number> = {
    r: 1,
    o: 2,
    y: 3,
    g: 4,
    b: 5,
    v: 6
  } as const;

  let currentDistance = 0
  let nextPoint = ""
  for (const point of pointsRemaining) {
    // log("furtherestPoint: Point", point)
    let distanceDelta = distance(waypoint_indexs[currentPoint], point)
    if (distanceDelta > currentDistance) {
      currentDistance = distanceDelta
      nextPoint = point
    }
  }
  log("Current Point: ", currentPoint, "Next Point: ", nextPoint)
  return nextPoint
}

const part1 = (rawInput: string) => {
  const program = parseInput(rawInput);
  let total_distance_traveled = 0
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
    const next_waypoint_index = waypoint_indexs[waypoint]
    let waypoint_distance = distance(current_position_index, waypoint)
    total_distance_traveled += waypoint_distance
    current_position_index = next_waypoint_index
  }

  return total_distance_traveled.toString();
};

const part2 = (rawInput: string) => {
  const input = parseInput(rawInput);
  let program = ""
  const waypoints = ["r", "o", "y", "g", "b", "v"]
  let waypoint_counts: Record<string, number> = {
    r: 0,
    o: 0,
    y: 0,
    g: 0,
    b: 0,
    v: 0
  };

  for (const waypoint of waypoints) {
    const count = countChar(input, waypoint)
    waypoint_counts[waypoint] = count
  }

  let current_position = "r"
  let next_point = ""

  for (const waypoint of waypoints) {
    let remainingPoints = []
    for (const point of waypoints) {
      if (waypoint_counts[point] > 0) {
        remainingPoints.push(point)
      }
    }
    // log("Remaining Points", remainingPoints)
    if (remainingPoints.length != 0) {
      next_point = furtherestPoint(current_position, remainingPoints)
      // log("Next Point", next_point)
      program += next_point.repeat(waypoint_counts[next_point])
      waypoint_counts[next_point] = 0;
      current_position = next_point
    }
  }


  log("Input: ", input)
  log("Program: ", program)
  return part1(program);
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
      {
        input: 'rybryb',
        expected: "32",
      },
      {
        input: 'groovyyoyo',
        expected: "55",
      },
      {
        input: 'roygbvroygbvroygbv',
        expected: "103",
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: TESTS_ONLY,
});
