import run from "aocrunner";
import type { Point } from "../utils/grid.js";

const DEBUG = false;
const TESTS_ONLY = false;

const log = (...args: unknown[]) => {
  if (DEBUG) console.log(...args);
};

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

const parseInstruction = (
  line: string,
): { locationName: string; instruction: Instruction } => {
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

const solvePoint = (
  locationName: string,
  solvedPoints: Map<string, Point>,
  instructions: Map<string, Instruction[]>,
): Point | undefined => {
  const known = solvedPoints.get(locationName);
  if (known !== undefined) return known;

  const definitions = instructions.get(locationName);
  if (definitions === undefined) return undefined;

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
        );
        const pointB = solvePoint(
          instruction.nameB,
          solvedPoints,
          instructions,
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
  return solution;
};

const part1 = (rawInput: string) => {
  const instructions = parseInput(rawInput);
  const solvedPoints = new Map<string, Point>();
  const solved = solvePoint("SHOVEL", solvedPoints, instructions);
  if (solved !== undefined) {
    return `${solved.x},${solved.y}`;
  }
};

const part2 = (rawInput: string) => {
  const instructions = parseInput(rawInput);
  const solvedPoints = new Map<string, Point>();

  // const solution = solvePoint("X", solvedPoints, instructions);
  //
  // return `${solution.x},${solution.y}`;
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
