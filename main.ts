// Strategy: pass when no valid bid exists (capacity short of the order, or
// the ceiling is not above the 3-points-per-unit cost). Otherwise bid above
// cost, shading toward the ceiling as capacity gets scarcer relative to the
// orders left, and one point keener from seat 2, which loses ties.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const inputName = readdirSync(inputDir).find((name) => name.endsWith(".in"));
if (!inputName) throw new Error("no input file");
const lines = readFileSync(join(inputDir, inputName), "utf8").trim().split("\n");
const count = Number(lines[0]);
const answers: string[] = [];

for (let i = 1; i <= count; i++) {
  const [order, size, ceiling, capacity, seat] = lines[i].split(" ").map(Number);
  const floor = 3 * size + 1;
  if (capacity < size || ceiling < floor) {
    answers.push("pass");
    continue;
  }
  const ordersLeft = 31 - order;
  const scarcity = 1 - capacity / Math.max(24, ordersLeft * 3);
  // Capacity that would otherwise go unused late in a duel is spent keener.
  const endgame = ordersLeft <= 5 && capacity >= ordersLeft * size ? 0.1 : 0;
  const share = Math.max(0, 0.2 + 0.5 * Math.min(1, Math.max(0, scarcity)) - endgame);
  let bid = floor + Math.floor((ceiling - floor) * share);
  if (seat === 2 && bid > floor) bid -= 1;
  answers.push(String(Math.min(ceiling, Math.max(floor, bid))));
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, inputName.replace(/\.in$/, ".out")), answers.join("\n") + "\n");
