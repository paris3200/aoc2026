import run from "aocrunner";

const TESTS_ONLY = false;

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

// Every ordered sequence of pressCount presses (a button can repeat),
// built by extending each sequence one press per round.
const getButtonSequences = (
  buttons: Button[],
  pressCount: number,
): Button[][] => {
  let combos: Button[][] = [[]];
  for (let count = 0; count < pressCount; count++) {
    const groups: Button[][] = [];
    const currentLength = combos.length;
    for (const button of buttons) {
      for (let i = 0; i < currentLength; i++) {
        groups.push([...combos[i], button]);
      }
    }
    combos = groups;
  }
  return combos;
};

const pressButton = (button: Button, display: string): string => {
  const beforePressDisplay = display;

  switch (button.operation) {
    case "append":
      if (display === "0") {
        display = button.value;
      } else {
        display = display + button.value;
      }
      break;

    case "multiply":
      display = (Number(display) * button.value).toString();
      break;

    case "divide":
      display = Math.floor(Number(display) / button.value).toString();
      break;

    case "replace":
      display = display.replaceAll(button.from, button.to);
      break;

    case "backspace":
      display = display.slice(0, -1);
      if (display === "") {
        display = "0";
      }
      break;

    case "octal":
      display = Number(display).toString(8);
      break;

    default: {
      const unhandled: never = button;
      throw new Error(`Unknown button: ${JSON.stringify(unhandled)}`);
    }
  }
  // The screen shows at most 4 digits; a press that would exceed that does nothing.
  return display.length <= 4 ? display : beforePressDisplay;
};

const getDisplayResult = (
  buttons: Button[],
  pressCount: number,
  initialDisplay: string,
): Set<number> => {
  const result = new Set<number>();
  const buttonCombos = getButtonSequences(buttons, pressCount);
  for (const combo of buttonCombos) {
    let comboDisplay = initialDisplay;
    for (const button of combo) {
      comboDisplay = pressButton(button, comboDisplay);
    }
    result.add(Number(comboDisplay));
  }
  return result;
};

// Flood fill over displays: only 10,000 are possible, so this ends quickly
// even though the number of button sequences is unlimited.
const getAllReachableNumbers = (
  buttons: Button[],
  initialDisplay: string,
): Set<number> => {
  const reachable: Set<number> = new Set([Number(initialDisplay)]);
  const toVisit: string[] = [initialDisplay];

  while (toVisit.length !== 0) {
    const display = toVisit.pop();
    if (display === undefined) break;

    for (const button of buttons) {
      const displayResult = pressButton(button, display);
      if (!reachable.has(Number(displayResult))) {
        reachable.add(Number(displayResult));
        toVisit.push(displayResult);
      }
    }
  }
  return reachable;
};

const part1 = (rawInput: string) => {
  const buttons = parseInput(rawInput);

  const displayResults = getDisplayResult(buttons, 3, "0");
  return [...displayResults]
    .reduce((total, display) => total + display, 0)
    .toString();
};

const part2 = (rawInput: string) => {
  const buttons = parseInput(rawInput);

  const displayResults = getAllReachableNumbers(buttons, "0");
  return [...displayResults]
    .reduce((total, display) => total + display, 0)
    .toString();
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
      {
        input: `[9] [*9] [/2] [1->9] [oct] [bksp]`,
        expected: "35332647",
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: TESTS_ONLY,
});
