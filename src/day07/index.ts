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
): Point => {
  if (solvedPoints.has(locationName)) {
    const solution = solvedPoints.get(locationName);
    return { x: solution.x, y: solution.y };
  }

  const unsolvedNames: string[] = [locationName];
  let x = 0;
  while (
    (unsolvedNames.length > 0 && x !== 100) ||
    !solvedPoints.has(locationName)
  ) {
    const solving = unsolvedNames.shift();
    const definitions = instructions.get(solving);
    for (const instruction of definitions) {
      switch (instruction.operation) {
        case "from":
          if (!solvedPoints.has(instruction.origin))
            unsolvedNames.push(instruction.origin);
          if (solvedPoints.has(instruction.origin)) {
            const origin = solvedPoints.get(instruction.origin);
            solvedPoints.set(solving, {
              x: origin.x + instruction.deltaX,
              y: origin.y + instruction.deltaY,
            } as Point);

            // log("From: ", instruction);
          }
          break;

        case "between":
          if (!solvedPoints.has(instruction.nameA))
            unsolvedNames.push(instruction.nameA);
          if (!solvedPoints.has(instruction.nameB))
            unsolvedNames.push(instruction.nameB);
          if (
            solvedPoints.has(instruction.nameA) &&
            solvedPoints.has(instruction.nameB)
          ) {
            const pointA = solvedPoints.get(instruction.nameA);
            const pointB = solvedPoints.get(instruction.nameB);
            // const deltaX = Math.abs(pointB.x - pointA.x) / 2;
            // const deltaY = Math.abs(pointB.y - pointA.y) / 2;
            const deltaX =
              (Math.max(pointB.x, pointA.x) - Math.min(pointB.x, pointA.x)) / 2;
            const deltaY =
              (Math.max(pointB.y, pointA.y) - Math.min(pointB.y, pointA.y)) / 2;
            const solvedPoint = {
              x: Math.min(pointA.x, pointB.x) + deltaX,
              y: Math.min(pointA.y, pointB.y) + deltaY,
            };
            solvedPoints.set(solving, solvedPoint);
          }
          // log("Between: ", instruction);
          // log("Solved: ", solvedPoints);
          // log("unsolvedNames: ", unsolvedNames);
          break;
      }
    }
    if (!solvedPoints.has(solving)) {
      unsolvedNames.push(solving);
    }
    x++;
  }
  // log("Instruction: ", instructions.get(locationName));
  // log("Solved: ", solvedPoints);
  // log("unsolvedNames: ", unsolvedNames);
  // log(`Solution Found for ${locationName}`);
  const solution = solvedPoints.get(locationName);
  return solution;
};

const part1 = (rawInput: string) => {
  const instructions = parseInput(rawInput);
  const toSolve = [];
  const solvedPoints = new Map<string, Point>();
  const unsolvedNames: string[] = [];

  // Add all "at" to the known points
  for (const [locationName, definitions] of instructions) {
    for (const instruction of definitions) {
      if (instruction.operation === "at") {
        const point = { x: instruction.location.x, y: instruction.location.y };
        solvedPoints.set(locationName, point);
      } else {
        unsolvedNames.push(locationName);
      }
    }
  }

  const solved = solvePoint("SHOVEL", solvedPoints, instructions);

  return `${solved.x},${solved.y}`;
};

const part2 = (rawInput: string) => {
  const instructions = parseInput(rawInput);
  const toSolve = [];
  const solvedPoints = new Map<string, Point>();
  const unsolvedNames: string[] = [];

  // Add all "at" to the known points
  for (const [locationName, definitions] of instructions) {
    for (const instruction of definitions) {
      if (instruction.operation === "at") {
        const point = { x: instruction.location.x, y: instruction.location.y };
        solvedPoints.set(locationName, point);
      } else {
        unsolvedNames.push(locationName);
      }
    }
  }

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
