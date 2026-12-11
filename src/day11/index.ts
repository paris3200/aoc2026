import run from "aocrunner";

const DEBUG = true;
const TESTS_ONLY = false;

const log = (...args: unknown[]) => {
  if (DEBUG) console.log(...args);
};

type Expression = {
  left: number | string;
  operator: string;
  right: number | string;
};

const toNumberOrString = (str: string): number | string => {
  const num = Number(str);
  return str.trim() !== "" && Number.isFinite(num) ? num : str;
};

const parseExpression = (rawExpression: string): Expression => {
  const [left, operator, right] = rawExpression.split(" ");
  return {
    left: toNumberOrString(left),
    operator,
    right: toNumberOrString(right),
  };
};

const parseInput = (rawInput: string) => {
  return rawInput.split("\n").map((line) => {
    const [instruction, conditional] = line.split(" if ");
    const parsedExpression = parseExpression(instruction.slice(6));
    let parsedConditional: Expression | undefined;
    if (conditional !== undefined) {
      parsedConditional = parseExpression(conditional);
    }
    return { expression: parsedExpression, conditional: parsedConditional };
  });
};

const part1 = (rawInput: string) => {
  let acc = 2026;
  for (const line of parseInput(rawInput)) {
    let condition = line.conditional === undefined;
    if (line.conditional !== undefined) {
      if (line.conditional.operator === ">") {
        condition = acc > Number(line.conditional.right);
      } else if (line.conditional.operator === "<") {
        condition = acc < Number(line.conditional.right);
      }
    }
    if (condition === true) {
      if (line.expression.left === "acc") {
        if (line.expression.operator === "+") {
          acc += Number(line.expression.right);
        }
        if (line.expression.operator === "-") {
          acc -= Number(line.expression.right);
        }
      } else {
        if (line.expression.operator === "+") {
          acc = Number(line.expression.left) + acc;
        }
        if (line.expression.operator === "-") {
          acc = Number(line.expression.left) - acc;
        }
      }
    }
  }

  return acc.toString();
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
          acc = acc + 48 if acc < 460
          acc = 1538 - acc
          acc = 2109 - acc if acc > 1055
          acc = acc + 513
          acc = acc + -8 if acc > 1554
          acc = 3937 - acc
          acc = 4773 - acc if acc > 2385
          acc = acc + 1 if acc > 2380
          acc = 4765 - acc if acc < 2382
          acc = acc + -1 if acc < 2384
          acc = 4769 - acc if acc < 2385
          acc = acc + -359`,
        expected: "3545",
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
