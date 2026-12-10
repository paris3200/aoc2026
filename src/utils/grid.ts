/**
 * A rectangular grid of characters, built from puzzle input.
 *
 * Import it from a day file (note the .js, even though this file is .ts):
 *
 *   import { DIRECTIONS_8, Grid, type Point } from "../utils/grid.js";
 *
 * Coordinates
 *   x is the column and grows to the right; y is the row and grows DOWN, like
 *   lines of text. The top-left cell is { x: 0, y: 0 }, "up" is y - 1, and the
 *   lookup into the rows array is rows[y][x] (row first).
 *
 * Typical use
 *
 *   const grid = Grid.fromInput(rawInput);
 *   const start = grid.find("S");                  // Point | undefined
 *   for (const wall of grid.findAll("#")) { ... }  // every "#", in reading order
 *   const around = grid.neighbors(point, DIRECTIONS_8)
 *     .filter((neighbor) => grid.get(neighbor) === "@");
 *   log(grid.toString());                          // print it while debugging
 *
 * Gotchas
 *   - fromInput() trims trailing whitespace, because the runner doesn't trim
 *     input.txt. If a puzzle's grid has meaningful spaces at the end of its
 *     last row, build the rows yourself and use the constructor.
 *   - set() changes the grid in place. If a puzzle needs the "before" and
 *     "after" of a step, build a new Grid for the next state instead.
 *   - This is for a fixed, filled-in rectangle. For grids that grow without
 *     bounds or where only a few cells matter, use a Set or Map keyed by
 *     `${x},${y}` in the day file instead.
 *
 * Tests: node practice/grid.check.ts
 */

/** A cell position: x is the column, y is the row. Also used for directions. */
export type Point = { x: number; y: number };

/**
 * A string key for a point, for use in a Set or Map. Objects compare by
 * reference, so a Set<Point> can't tell that two { x: 1, y: 2 } are the same
 * cell; equal points always give equal keys.
 *
 * @example
 *   const seen = new Set<string>();
 *   seen.add(pointKey({ x: 1, y: 2 }));
 *   seen.has(pointKey({ x: 1, y: 2 })); // true
 */
export const pointKey = (point: Point): string => {
  return `${point.x},${point.y}`;
};

/**
 * One step up, right, down, left, as offsets to add to a Point.
 * Pass to neighbors() for the four cells that share an edge.
 */
export const DIRECTIONS_4: Point[] = [
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: +1 },
  { x: -1, y: 0 },
];

/**
 * DIRECTIONS_4 plus the four diagonals. Pass to neighbors() for all eight
 * surrounding cells.
 */
export const DIRECTIONS_8: Point[] = [
  ...DIRECTIONS_4,
  { x: -1, y: -1 },
  { x: +1, y: -1 },
  { x: -1, y: +1 },
  { x: +1, y: +1 },
];

export class Grid {
  /** Number of columns. Valid x values are 0 to width - 1. */
  readonly width: number;
  /** Number of rows. Valid y values are 0 to height - 1. */
  readonly height: number;
  /**
   * The cells, indexed rows[y][x]. Prefer get() and set(), which check bounds;
   * reach for rows directly only for whole-row work.
   */
  readonly rows: string[][];

  /**
   * Build a grid from puzzle input, one line per row. Trailing whitespace
   * (like the newline editors add at the end of input.txt) is ignored, so it
   * can't turn into an empty last row.
   *
   * @example
   *   const grid = Grid.fromInput("ab\ncd\nef");
   *   grid.width;  // 2
   *   grid.height; // 3
   */
  static fromInput(rawInput: string): Grid {
    const rows = rawInput
      .trimEnd()
      .split("\n")
      .map((row) => [...row]);
    return new Grid(rows);
  }

  /**
   * Build a grid from rows that are already split into characters. Use this
   * when you don't have puzzle text, e.g. a blank grid or a copy of another.
   *
   * The grid keeps this array (it doesn't copy it), so set() changes the
   * array you passed in too. Rows must all be the same length, and there must
   * be at least one.
   */
  constructor(rows: string[][]) {
    const rowLength = rows[0].length;
    const columnHeight = rows.length;
    this.width = rowLength;
    this.height = columnHeight;
    this.rows = rows;
  }

  /** Is the point inside the grid? Negative coordinates are not. */
  inBounds(point: Point): boolean {
    return (
      point.x >= 0 &&
      point.x < this.width &&
      point.y >= 0 &&
      point.y < this.height
    );
  }

  /**
   * The character at the point, or undefined when it's off the edge. Because
   * off-the-edge is undefined, not an error, edge cells need no special case:
   *
   * @example
   *   grid.get({ x: -1, y: 0 }) === "#"; // false, no bounds check needed
   */
  get(point: Point): string | undefined {
    if (this.inBounds(point)) {
      return this.rows[point.y][point.x];
    }
  }

  /**
   * Change the character at the point, in place. Throws when it's off the
   * edge: writing outside the grid is always a bug, so it fails loudly.
   */
  set(point: Point, value: string): void {
    if (!this.inBounds(point)) {
      throw new Error(
        `Point {${point.x}, ${point.y}} is not within the bounds of the grid.`,
      );
    }

    this.rows[point.y][point.x] = value;
  }

  /**
   * The in-bounds points one step away in each direction. Defaults to the
   * four edge neighbors; pass DIRECTIONS_8 to include diagonals. Returns
   * points, not characters: use get() on them to see what's there.
   *
   * @example
   *   grid.neighbors({ x: 0, y: 0 });               // corner: 2 points
   *   grid.neighbors({ x: 0, y: 0 }, DIRECTIONS_8); // corner: 3 points
   *   grid.neighbors(point).map((n) => grid.get(n)); // the characters
   */
  neighbors(point: Point, directions: Point[] = DIRECTIONS_4): Point[] {
    return directions
      .map((direction) => ({
        x: point.x + direction.x,
        y: point.y + direction.y,
      }))
      .filter((neighbor) => this.inBounds(neighbor));
  }

  /**
   * Every point holding this character, in reading order (top row first,
   * left to right). Empty array if there are none.
   */
  findAll(char: string): Point[] {
    const matchingPoints: Point[] = [];
    for (let rowIndex = 0; rowIndex < this.height; rowIndex++) {
      for (let columnIndex = 0; columnIndex < this.width; columnIndex++) {
        if (this.rows[rowIndex][columnIndex] === char) {
          matchingPoints.push({ x: columnIndex, y: rowIndex });
        }
      }
    }
    return matchingPoints;
  }

  /**
   * The first point holding this character in reading order, or undefined if
   * there is none. Handy for a single marker like "S" or "E".
   */
  find(char: string): Point | undefined {
    return this.findAll(char)[0];
  }

  /**
   * The grid as text, the same shape as the input (no trailing newline), for
   * debugging: log(grid.toString()). Template strings call it automatically,
   * so `${grid}` works too.
   */
  toString(): string {
    return this.rows.map((row) => row.join("")).join("\n");
  }
}
