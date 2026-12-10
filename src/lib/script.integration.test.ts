/**
 * Ejecuta los scripts generados contra un repositorio de git temporal y comprueba
 * los commits que deja. Probar el texto generado no basta: un fallo de escapado o
 * de framing del stream de fast-import solo aparece al ejecutarlo.
 *
 * Cada shell se salta si no está disponible en la máquina.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  type ContributionData,
  generateBashScript,
  generatePowerShellScript,
} from "./script";

const CONTRIBUTIONS: ContributionData = {
  "2025-01-01": 1,
  "2025-01-03": 2,
  "2025-02-10": 3,
};
const EXPECTED_DATES = [
  "2025-01-01",
  "2025-01-03",
  "2025-01-03",
  "2025-02-10",
  "2025-02-10",
  "2025-02-10",
];
/** Acentos, comillas, barra, `$` y acento grave: todo lo que un shell puede interpretar. */
const MESSAGE = 'café "ñandú" $HOME `whoami` \\o/';
const AUTHOR = "Unai Prueba Ñ";

function git(cwd: string, ...args: string[]): string {
  return execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
}

function works(command: string, args: string[]): boolean {
  const probe = spawnSync(command, args, { encoding: "utf8" });
  return probe.status === 0 && probe.stdout.trim() === "ok";
}

/** En Windows, el `bash` del PATH puede ser el de WSL, que no ve este git: se usa el de Git for Windows. */
function findBash(): string | undefined {
  try {
    const bash =
      process.platform === "win32"
        ? path.resolve(git(".", "--exec-path"), "../../../bin/bash.exe")
        : "bash";
    return works(bash, ["-c", "echo ok"]) ? bash : undefined;
  } catch {
    return undefined;
  }
}

const bash = findBash();
const hasPwsh = works("pwsh", ["-NoProfile", "-Command", "echo ok"]);

const tempDirs: string[] = [];

function makeRepo(): string {
  const dir = mkdtempSync(path.join(tmpdir(), "commit-drawings-"));
  tempDirs.push(dir);
  git(dir, "init", "-q", "-b", "main");
  git(dir, "config", "user.name", AUTHOR);
  git(dir, "config", "user.email", "prueba@example.com");
  return dir;
}

function writeScript(content: string, extension: string): string {
  const dir = mkdtempSync(path.join(tmpdir(), "commit-drawings-script-"));
  tempDirs.push(dir);
  const file = path.join(dir, `script.${extension}`);
  writeFileSync(file, content, "utf8");
  return file;
}

function expectDrawing(repo: string) {
  expect(git(repo, "rev-list", "--count", "main")).toBe(
    String(EXPECTED_DATES.length),
  );
  expect(
    git(repo, "log", "--reverse", "--format=%ad", "--date=short").split("\n"),
  ).toEqual(EXPECTED_DATES);
  expect(git(repo, "log", "-1", "--format=%B")).toBe(MESSAGE);
  expect(git(repo, "log", "-1", "--format=%an")).toBe(AUTHOR);
  expect(git(repo, "status", "--porcelain")).toBe("");
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    try {
      rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
    } catch {
      // Un temporal que no se puede borrar no invalida el test.
    }
  }
});

describe("los scripts generados, ejecutados de verdad", () => {
  it.skipIf(!bash)("bash recrea el dibujo con commits reales", () => {
    const repo = makeRepo();
    const script = writeScript(
      generateBashScript(CONTRIBUTIONS, 2025, MESSAGE),
      "sh",
    );

    const run = spawnSync(bash!, [script.replace(/\\/g, "/")], {
      cwd: repo,
      encoding: "utf8",
    });

    expect(run.status, run.stderr).toBe(0);
    expectDrawing(repo);
  }, 90_000);

  it.skipIf(!hasPwsh)("PowerShell recrea el dibujo con commits reales", () => {
    const repo = makeRepo();
    const script = writeScript(
      generatePowerShellScript(CONTRIBUTIONS, 2025, MESSAGE),
      "ps1",
    );

    const run = spawnSync(
      "pwsh",
      ["-NoProfile", "-NonInteractive", "-File", script],
      { cwd: repo, encoding: "utf8" },
    );

    expect(run.status, run.stderr).toBe(0);
    expectDrawing(repo);
  }, 90_000);
});
