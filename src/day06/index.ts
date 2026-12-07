import run from "aocrunner";
import type { Point } from "../utils/grid.js";

const DEBUG = true;
const TESTS_ONLY = false;

const log = (...args: unknown[]) => {
  if (DEBUG) console.log(...args);
};

type Graph = Map<number, number[]>;

type Orientation = (point: Point) => Point;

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

const addNeighbors = (graph: Graph, id: number, neighbors: number[]): void => {
  const idExists = graph.has(id);
  // // It doesn't exists, let's add it.
  if (idExists === false) graph.set(id, neighbors);

  if (idExists) {
    const existingNeighbors = graph.get(id);
    const mergedNeighbors = [
      ...new Set([...neighbors, ...(existingNeighbors ?? [])]),
    ];
    graph.set(id, mergedNeighbors);
  }
};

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

const findCorners = (graph: Graph): number[] => {
  const cornerIds = [];
  for (const light of graph) {
    const [id, neighbors] = [...light];
    if (neighbors.length === 2) {
      cornerIds.push(id);
    }
  }
  return cornerIds;
};

const bfs = (graph: Graph, start: number): Map<number, number> => {
  const queue: number[] = [];
  queue.push(start);
  const distance = new Map<number, number>();
  distance.set(start, 0);

  while (queue.length > 0) {
    const lightId = queue.shift();
    if (lightId === undefined) throw new Error("Queue was empty");

    const neighbors = graph.get(lightId);
    if (neighbors === undefined)
      throw new Error(`Light ${lightId} not in graph`);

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

// Center is equal distance all 4 corners
const findCenter = (graph: Graph): number => {
  const corners = findCorners(graph);
  const cornerdistance = corners.map((corner) => bfs(graph, corner));
  for (const id of graph.keys()) {
    const firstDist = cornerdistance[0].get(id);
    if (
      firstDist !== undefined &&
      cornerdistance.every((map) => map.get(id) === firstDist)
    ) {
      return id;
    }
  }
  throw new Error("No light is equidistant from all 4 corners");
};

const part1 = (rawInput: string) => {
  const graph = parseInput(rawInput);
  return findCenter(graph).toString();
};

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

const part2 = (rawInput: string) => {
  const graph = parseInput(rawInput);
  const n = Math.sqrt(graph.size);
  if (!Number.isInteger(n)) throw new Error("Graph is not a square");
  const coords = new Map<number, Point>();

  const corners = findCorners(graph);
  const originCorner = corners[0];
  const dA = bfs(graph, originCorner);
  const neighboringCorner = corners.filter(
    (corner) => dA.get(corner) === n - 1,
  );
  const dB = bfs(graph, neighboringCorner[0]);

  for (const id of graph.keys()) {
    const deltaA = dA.get(id);
    const deltaB = dB.get(id);
    if (deltaA === undefined)
      throw new Error(`No distance recorded for light ${id} in deltaA`);
    if (deltaB === undefined)
      throw new Error(`No distance recorded for light ${id} in deltaB`);

    const r = (deltaA + deltaB - n + 1) / 2;
    const c = deltaA - r;

    coords.set(id, { x: c, y: r });
  }

  const anchors = new Map<number, Point>();
  let targetId = 0;
  if (graph.has(2026)) {
    // Input Data
    anchors.set(1, { x: 47, y: 30 });
    anchors.set(2, { x: 29, y: 59 });
    anchors.set(3, { x: 56, y: 35 });
    targetId = 2026;
  } else {
    // Test Data
    anchors.set(1, { x: 11, y: 20 });
    anchors.set(2, { x: 10, y: 22 });
    anchors.set(3, { x: 12, y: 20 });
    targetId = 7;
  }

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
