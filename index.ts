// pukuv - cname clash for DNS records, in TypeScript
import { readFileSync } from "node:fs";

const NAME = "pukuv";
const NOUN = "record";

export function splitUnits(text: string): string[] {
  return text.split("\n").map((line) => line.trim()).filter((line) => line !== "");
}

interface Rec {
  name: string;
  ttl: string | null;
  type: string;
  rdata: string;
}

function parseRec(unit: string): Rec | null {
  const t = unit.trim().split(/\s+/);
  if (t.length < 3) return null;
  let i = 1;
  let ttl: string | null = null;
  if (/^\d+$/.test(t[i])) {
    ttl = t[i];
    i++;
  }
  if ((t[i] ?? "").toUpperCase() === "IN") i++;
  if (!t[i]) return null;
  return { name: t[0].toLowerCase(), ttl, type: t[i].toUpperCase(), rdata: t.slice(i + 1).join(" ") };
}

export function checkCnameClash(unit: string, n: number, units: string[]): string | null {
  const r = parseRec(unit);
  if (!r || r.type !== "CNAME") return null;
  for (let i = 0; i < units.length; i++) {
    const o = i === n ? null : parseRec(units[i]);
    if (o && o.name === r.name && o.type !== "CNAME") return `CNAME at ${r.name} cannot coexist with the ${o.type} record #${i + 1}`;
    if (o && o.name === r.name && i < n) return `${r.name} already has a CNAME in record #${i + 1}`;
  }
  return null;
}

export function checkFqdnDot(unit: string, n: number, units: string[]): string | null {
  const r = parseRec(unit);
  if (!r || !["CNAME", "NS", "MX", "PTR"].includes(r.type)) return null;
  const target = r.rdata.split(/\s+/).pop() ?? "";
  if (target.includes(".") && !target.endsWith(".")) {
    return `target ${target} has no trailing dot, so it may be completed with a search domain`;
  }
  return null;
}

export function fixFqdnDot(unit: string): string {
  return checkFqdnDot(unit, 0, [unit]) === null ? unit : unit.trimEnd() + ".";
}

export const RULES: [string, (unit: string, n: number, units: string[]) => string | null][] = [
  ["cname_clash", checkCnameClash],
  ["fqdn_dot", checkFqdnDot],
];

const USAGE = "usage: pukuv [options] <file | ->";

function readSource(path: string): string {
  return readFileSync(path === "-" ? 0 : path, "utf8");
}

export function run(args: string[]): number {
  const paths: string[] = [];
  for (const arg of args) {
    if (arg.startsWith("-") && arg !== "-") {
      console.error(`${NAME}: unknown option ${arg}`);
      return 2;
    }
    paths.push(arg);
  }
  if (paths.length !== 1) {
    console.error(USAGE);
    return 2;
  }
  let text: string;
  try {
    text = readSource(paths[0]);
  } catch (exc) {
    console.error(`${NAME}: cannot read ${paths[0]}: ${(exc as Error).message}`);
    return 2;
  }
  const units = splitUnits(text);
  let found = 0;
  units.forEach((unit, n) => {
    for (const [, check] of RULES) {
      const message = check(unit, n, units);
      if (message) {
        found++;
        console.log(`${NAME} [note] ${NOUN} #${n + 1}: ${message}`);
      }
    }
  });
  return found ? 1 : 0;
}

if (/[\\/]index\.ts$/.test(process.argv[1] ?? "")) {
  process.exitCode = run(process.argv.slice(2));
}
