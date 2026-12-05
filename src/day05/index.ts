import run from "aocrunner";

const DEBUG = true;
const TESTS_ONLY = true;

const log = (...args: unknown[]) => {
  if (DEBUG) console.log(...args);
};

type Button =
  | { operation: "append"; value: string }
  | { operation: "multiply"; value: number }
  | { operation: "divide"; value: number }
  | { operation: "replace"; from: string; to: string }
  | { operation: "octal" }
  | { operation: "backspace" };

const parseInput = (rawInput: string): Button[] => {
  return rawInput.split(" ").map((button) => {
    button = button.slice(1, -1);
    if (button.length === 1) {
      return { operation: "append", value: button };
    }
    if (button.length === 2) {
      const operator = button.slice(0, 1);
      const digit = button.slice(1);

      if (operator === "*")
        return { operation: "multiply", value: Number(digit) };
      if (operator === "/")
        return { operation: "divide", value: Number(digit) };
    }
    if (button === "bksp") {
      return { operation: "backspace" };
    }
    if (button === "oct") {
      return { operation: "octal" };
    }
    if (button.length === 4) {
      const from = button.slice(0, 1);
      const to = button.slice(-1);
      return { operation: "replace", from, to };
    }
    throw new Error("Not a valid button");
  });
};

const getButtonCombos = (buttons: Button[], pressCount: number): Button[][] => {
  // TODO: Return an array of every button combo without repeats
  return [[]];
};

const pressButton = (button: Button, initialDisplay: string): string => {
  // TODO: apply button push to initialDisplay and return the result
  return "";
};

const getDisplayResult = (
  buttons: Button[],
  pressCount: number,
  initialDisplay: string,
): Set<number> => {
  const display = initialDisplay;
  // TODO: Get every combination of button presses with a length of pressCount
  // TODO: For every combination, reset initialDisplay, press each button
  // TODO: Return the resulting display
  return new Set();
};

const part1 = (rawInput: string) => {
  const buttons = parseInput(rawInput);

  const displayResults = getDisplayResult(buttons, 3, "0");

  return [...displayResults].reduce((total, display) => total + display, 0);
};

const part2 = (rawInput: string) => {
  const input = parseInput(rawInput);

  return;
};

run({
  part1: {
    tests: [
      {
        input: `[9] [*9] [/2] [1->9] [oct] [bksp]`,
        expected: "4268",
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
