import run from "aocrunner";
import type { Point } from "../utils/grid.js";

const TESTS_ONLY = false;

// Light id -> ids of the lights it's wired to (stored in both directions).
type Graph = Map<number, number[]>;
// Rotates and/or flips a grid position.
type Orientation = (point: Point) => Point;
// Known real coordinates for lights 1-3, and the light whose position we want.
type Placement = {
  anchors: Map<number, Point>;
  targetId: number;
};

const TEST_PLACEMENT: Placement = {
  anchors: new Map([
    [1, { x: 11, y: 20 }],
    [2, { x: 10, y: 22 }],
    [3, { x: 12, y: 20 }],
  ]),
  targetId: 7,
};

const REAL_PLACEMENT: Placement = {
  anchors: new Map([
    [1, { x: 47, y: 30 }],
    [2, { x: 29, y: 59 }],
    [3, { x: 56, y: 35 }],
  ]),
  targetId: 2026,
};

// All 8 ways to rotate or flip a square grid: 4 sign flips, then the same
// with x and y swapped.
const ORIENTATIONS: Orientation[] = [
  ({ x, y }) => ({ x, y }), // as-is
  ({ x, y }) => ({ x: -x, y }),
  ({ x, y }) => ({ x, y: -y }),
  ({ x, y }) => ({ x: -x, y: -y }),
  ({ x, y }) => ({ x: y, y: x }),
  ({ x, y }) => ({ x: -y, y: x }),
  ({ x, y }) => ({ x: y, y: -x }),
  ({ x, y }) => ({ x: -y, y: -x }),
];

// Adds neighbors to a light's list, creating the entry if needed and
// skipping duplicates.
const addNeighbors = (graph: Graph, id: number, neighbors: number[]): void => {
  const idExists = graph.has(id);
  if (idExists === false) {
    graph.set(id, neighbors);
  } else {
    const existingNeighbors = graph.get(id);
    const mergedNeighbors = [
      ...new Set([...neighbors, ...(existingNeighbors ?? [])]),
    ];
    graph.set(id, mergedNeighbors);
  }
};

// Builds the graph from lines like "5-7,6,2". Each connection is added both
// ways, since some lights never get a line of their own.
const parseInput = (rawInput: string): Graph => {
  const lines = rawInput.split("\n").map((line) => {
    const [id, neighbors] = line.split("-");
    const neighborList = neighbors
      .split(",")
      .map((neighbor) => Number(neighbor));
    const idNumber = Number(id);
    return { id: idNumber, neighborList };
  });
  const graph = new Map<number, number[]>();

  for (const line of lines) {
    addNeighbors(graph, line.id, line.neighborList);

    for (const neighborId of line.neighborList) {
      addNeighbors(graph, neighborId, [line.id]);
    }
  }
  return graph;
};

// Corner lights are the only ones with exactly 2 connections.
const findCorners = (graph: Graph): number[] => {
  return [...graph]
    .filter(([_id, neighbors]) => neighbors.length === 2)
    .map(([id]) => id);
};

// Breadth-first search: steps from start to every light. The distance map
// doubles as the visited set.
const bfs = (graph: Graph, start: number): Map<number, number> => {
  const queue: number[] = [start];
  const distance = new Map([[start, 0]]);

  while (queue.length > 0) {
    const lightId = queue.shift();
    if (lightId === undefined) throw new Error("Queue was empty");

    const neighbors = graph.get(lightId) ?? [];

    const currentDistance = distance.get(lightId);
    if (currentDistance === undefined)
      throw new Error(`No distance recorded for light ${lightId}`);

    for (const neighborId of neighbors) {
      if (!distance.has(neighborId)) {
        queue.push(neighborId);
        distance.set(neighborId, currentDistance + 1);
      }
    }
  }
  return distance;
};

// The center is the only light the same number of steps from all 4 corners.
const findCenter = (graph: Graph): number => {
  const corners = findCorners(graph);
  const cornerDistances = corners.map((corner) => bfs(graph, corner));
  for (const id of graph.keys()) {
    const firstDist = cornerDistances[0].get(id);
    if (
      firstDist !== undefined &&
      cornerDistances.every((map) => map.get(id) === firstDist)
    ) {
      return id;
    }
  }
  throw new Error("No light is equidistant from all 4 corners");
};

// Looks up a light's position, throwing if it's missing.
const getPosition = (positions: Map<number, Point>, id: number): Point => {
  const position = positions.get(id);
  if (position === undefined)
    throw new Error(`Position with id ${id} does not exist`);

  return { x: position.x, y: position.y };
};

const addPoints = (a: Point, b: Point): Point => {
  return { x: a.x + b.x, y: a.y + b.y };
};

const samePoint = (a: Point, b: Point): boolean => {
  return a.x === b.x && a.y === b.y;
};

// Gives every light a grid position from its distances to two corners on the
// same edge. With the origin corner at (0, 0) and the edge corner at
// (n - 1, 0): fromOrigin = r + c and fromEdge = r + (n - 1 - c), solved for
// r and c. The result may be rotated or flipped; placeLight corrects that.
const gridPositions = (graph: Graph): Map<number, Point> => {
  const n = Math.sqrt(graph.size);
  if (!Number.isInteger(n)) throw new Error("Graph is not a square");
  const coords = new Map<number, Point>();

  const corners = findCorners(graph);
  const originCorner = corners[0];
  const originDistances = bfs(graph, originCorner);
  const edgeCorners = corners.filter(
    (corner) => originDistances.get(corner) === n - 1,
  );
  const edgeDistances = bfs(graph, edgeCorners[0]);

  for (const id of graph.keys()) {
    const fromOrigin = originDistances.get(id);
    const fromEdge = edgeDistances.get(id);
    if (fromOrigin === undefined)
      throw new Error(`Light ${id} not reachable from the origin corner`);
    if (fromEdge === undefined)
      throw new Error(`Light ${id} not reachable from the edge corner`);

    const r = (fromOrigin + fromEdge - n + 1) / 2;
    const c = fromOrigin - r;

    coords.set(id, { x: c, y: r });
  }
  return coords;
};

// Tries each orientation: shift it so light 1 lands on its real position,
// and keep it if lights 2 and 3 land on theirs too. Then place the target
// the same way.
const placeLight = (
  coords: Map<number, Point>,
  anchors: Map<number, Point>,
  targetId: number,
): Point => {
  const grid1 = getPosition(coords, 1);
  const grid2 = getPosition(coords, 2);
  const grid3 = getPosition(coords, 3);
  const target = getPosition(coords, targetId);
  const real1 = getPosition(anchors, 1);
  const real2 = getPosition(anchors, 2);
  const real3 = getPosition(anchors, 3);

  for (const orientation of ORIENTATIONS) {
    const oriented1 = orientation(grid1);
    const offset = { x: real1.x - oriented1.x, y: real1.y - oriented1.y };

    if (
      samePoint(real2, addPoints(orientation(grid2), offset)) &&
      samePoint(real3, addPoints(orientation(grid3), offset))
    ) {
      return addPoints(orientation(target), offset);
    }
  }
  throw new Error("No orientation fits");
};

const part1 = (rawInput: string) => {
  const graph = parseInput(rawInput);
  return findCenter(graph).toString();
};

const part2 = (rawInput: string) => {
  const graph = parseInput(rawInput);
  const coords = gridPositions(graph);

  // Only the real input has the target light, so it picks which set to use.
  const { anchors, targetId } = graph.has(REAL_PLACEMENT.targetId)
    ? REAL_PLACEMENT
    : TEST_PLACEMENT;

  const solution = placeLight(coords, anchors, targetId);
  return `${solution.x},${solution.y}`;
};

run({
  part1: {
    tests: [
      {
        input: `
          7-8
          6-9,8
          1-4,6
          5-7,6,2
          9-2,4
          3-1
          8-3
        `,
        expected: "6",
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `
          7-8
          6-9,8
          1-4,6
          5-7,6,2
          9-2,4
          3-1
          8-3
        `,
        expected: "12,22",
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: TESTS_ONLY,
});
