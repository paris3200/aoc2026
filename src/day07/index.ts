import run from "aocrunner";
import type { Point } from "../utils/grid.js";

const TESTS_ONLY = true;

type Instruction =
  | { operation: "at"; location: Point }
  | {
      operation: "from";
      deltaX: number;
      deltaY: number;
      origin: string;
    }
  | {
      operation: "between";
      nameA: string;
      nameB: string;
    };

type NamedInstruction = { locationName: string; instruction: Instruction };

const parseInstruction = (line: string): NamedInstruction => {
  const [locationName, definition] = line.split(" is ");
  const words = definition.split(" ");

  let instruction: Instruction;

  if (definition.includes("at")) {
    const coords = words[1];
    if (coords === undefined) throw new Error(`bad instruction: ${words}`);
    const [x, y] = coords.split(",").map((coord) => Number(coord));
    instruction = {
      operation: "at",
      location: { x, y },
    };
  } else if (definition.includes("from")) {
    const origin = words[2];
    const deltaString = words[0];

    const [deltaX, deltaY] = deltaString.split(",").map((str) => Number(str));
    instruction = {
      operation: "from",
      deltaX,
      deltaY,
      origin,
    };
  } else if (definition.includes("between")) {
    const pointA = words[1];
    const pointB = words[3];
    instruction = { operation: "between", nameA: pointA, nameB: pointB };
  } else {
    throw new Error(`Not a valid instruction:  ${locationName}`);
  }

  return { locationName, instruction };
};

const parseInput = (rawInput: string): Map<string, Instruction[]> => {
  const instructions = new Map<string, Instruction[]>();
  for (const line of rawInput.split("\n")) {
    const { locationName, instruction } = parseInstruction(line);
    const existing = instructions.get(locationName);
    if (existing === undefined) {
      instructions.set(locationName, [instruction]);
    } else {
      existing.push(instruction);
    }
  }

  return instructions;
};

// Every instruction that uses `name` on its right-hand side.
const findReferences = (
  name: string,
  instructions: Map<string, Instruction[]>,
): NamedInstruction[] => {
  const matches: NamedInstruction[] = [];
  for (const [locationName, definitions] of instructions) {
    for (const definition of definitions) {
      switch (definition.operation) {
        case "from": {
          if (definition.origin === name)
            matches.push({ locationName, instruction: definition });
          break;
        }
        case "between": {
          if (definition.nameA === name || definition.nameB === name)
            matches.push({ locationName, instruction: definition });
          break;
        }
      }
    }
  }
  return matches;
};

// Work out `name` by running the lines that mention it backwards.
const solveBackwards = (
  name: string,
  solvedPoints: Map<string, Point>,
  instructions: Map<string, Instruction[]>,
  inProgress: Set<string>,
): Point | undefined => {
  const matches = findReferences(name, instructions);

  for (const match of matches) {
    const solved = solvePoint(
      match.locationName,
      solvedPoints,
      instructions,
      inProgress,
    );
    if (solved === undefined) continue;
    switch (match.instruction.operation) {
      case "from": {
        const solution = {
          x: solved.x - match.instruction.deltaX,
          y: solved.y - match.instruction.deltaY,
        };
        solvedPoints.set(name, solution);
        return solution;
      }

      case "between": {
        const othername =
          name === match.instruction.nameA
            ? match.instruction.nameB
            : match.instruction.nameA;
        const other = solvePoint(
          othername,
          solvedPoints,
          instructions,
          inProgress,
        );
        if (other === undefined) continue;

        const solvedPoint = {
          x: 2 * solved.x - other.x,
          y: 2 * solved.y - other.y,
        };

        solvedPoints.set(name, solvedPoint);
        return solvedPoint;
      }
    }
  }
  return undefined;
};

const solvePoint = (
  locationName: string,
  solvedPoints: Map<string, Point>,
  instructions: Map<string, Instruction[]>,
  inProgress: Set<string>,
): Point | undefined => {
  if (inProgress.has(locationName)) return undefined;

  const known = solvedPoints.get(locationName);
  if (known !== undefined) return known;

  const definitions = instructions.get(locationName) ?? [];

  inProgress.add(locationName);
  for (const instruction of definitions) {
    switch (instruction.operation) {
      case "at": {
        const point = {
          x: instruction.location.x,
          y: instruction.location.y,
        };
        solvedPoints.set(locationName, point);
        break;
      }

      case "from": {
        const solved = solvePoint(
          instruction.origin,
          solvedPoints,
          instructions,
          inProgress,
        );
        if (solved === undefined) break;
        solvedPoints.set(locationName, {
          x: solved.x + instruction.deltaX,
          y: solved.y + instruction.deltaY,
        });
        break;
      }

      case "between": {
        const pointA = solvePoint(
          instruction.nameA,
          solvedPoints,
          instructions,
          inProgress,
        );
        const pointB = solvePoint(
          instruction.nameB,
          solvedPoints,
          instructions,
          inProgress,
        );
        if (pointA === undefined) break;
        if (pointB === undefined) break;
        const solvedPoint = {
          x: (pointB.x - pointA.x) / 2 + pointA.x,
          y: (pointB.y - pointA.y) / 2 + pointA.y,
        };
        solvedPoints.set(locationName, solvedPoint);
        break;
      }
    }
  }
  const solution = solvedPoints.get(locationName);
  inProgress.delete(locationName);
  if (solution !== undefined) return solution;

  const result = solveBackwards(
    locationName,
    solvedPoints,
    instructions,
    inProgress,
  );
  if (result !== undefined) {
    inProgress.delete(locationName);
  }
  return result;
};

const part1 = (rawInput: string) => {
  const instructions = parseInput(rawInput);
  const solvedPoints = new Map<string, Point>();
  const inProgress = new Set<string>();
  const solved = solvePoint("SHOVEL", solvedPoints, instructions, inProgress);
  if (solved !== undefined) {
    return `${solved.x},${solved.y}`;
  }
};

const part2 = (rawInput: string) => {
  const instructions = parseInput(rawInput);
  const solvedPoints = new Map<string, Point>();
  const inProgress = new Set<string>();
  const solved = solvePoint("X", solvedPoints, instructions, inProgress);
  if (solved !== undefined) {
    return `${solved.x},${solved.y}`;
  }
};

run({
  part1: {
    tests: [
      {
        input: `
          A is at 10606,13707
          B is +17,-161 from A
          C is -91,+60 from D
          E is at 10379,13888
          G is +0,-0 from H
          SHOVEL is between F and C
          F is at 9960,13817
          D is between E and B`,
        expected: "10185,13797",
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `
          A is at 10606,13707
          B is +17,-161 from A
          C is -91,+60 from D
          E is at 10379,13888
          G is +0,-0 from H
          SHOVEL is between F and C
          F is at 9960,13817
          D is between E and B`,
        expected: "",
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: TESTS_ONLY,
});
