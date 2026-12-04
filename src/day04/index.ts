import run from "aocrunner";

const DEBUG = true;
const TESTS_ONLY = false;

const log = (...args: unknown[]) => {
  if (DEBUG) console.log(...args);
};

const parseInput = (rawInput: string) => {
  return rawInput.split("\n");
};

// Could a repeating pattern of length p have printed this barcode?
const fitsPeriod = (barcode: string, p: number): boolean => {
  const pattern: (string | undefined)[] = new Array(p); // one slot per instruction, all empty

  for (let i = 0; i < barcode.length; i++) {
    const char = barcode[i];
    const slot = i % p;
    if (char === "?") {
      continue;
    }

    if (pattern[slot] === undefined) {
      pattern[slot] = char;
    } else if (pattern[slot] !== char) {
      return false;
    }
  }

  return true;
};

const getInstructionCount = (barcode: string): number => {
  for (let p = 1; p <= barcode.length; p++) {
    if (fitsPeriod(barcode, p)) return p;
  }
  return 0;
};

const part1 = (rawInput: string) => {
  const barcodes = parseInput(rawInput);
  let instructionCount = 0;

  for (const barcode of barcodes) {
    instructionCount += getInstructionCount(barcode);
  }
  return instructionCount.toString();
};

const part2 = (rawInput: string) => {
  const barcode = parseInput(rawInput).join("");

  return getInstructionCount(barcode).toString();
};

run({
  part1: {
    tests: [
      {
        input: `
          rgbrgbrgbr
          ?rv
          o??v???y
          ??bg?v??
          ??b?????
          ???`,
        expected: "16",
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `
          rro??
          ?g
          ?g???
          ??r?????
          ??g?
          ??
          yy?v?o
          ???v
          b?g??
          ?y??v?or
          ????r?o
          ??
          ?????
          ?r??v?r`,
        expected: "16",
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: TESTS_ONLY,
});
