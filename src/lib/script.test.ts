import { describe, expect, it } from "vitest";
import {
  buildCommitList,
  generateBashScript,
  generatePowerShellScript,
} from "./script";

describe("buildCommitList", () => {
  it("crea un commit por nivel, ignora los días vacíos y ordena por fecha", () => {
    const commits = buildCommitList(
      { "2025-03-02": 2, "2025-01-15": 1, "2025-02-01": 0 },
      "msg",
    );

    expect(commits.map((c) => c.date)).toEqual([
      "2025-01-15",
      "2025-03-02",
      "2025-03-02",
    ]);
    expect(commits.map((c) => c.content)).toEqual([
      "msg - 2025-01-15 (1/1)",
      "msg - 2025-03-02 (1/2)",
      "msg - 2025-03-02 (2/2)",
    ]);
  });

  it("fecha cada commit a mediodía UTC de su día", () => {
    const [commit] = buildCommitList({ "2025-06-30": 1 }, "msg");

    expect(new Date(commit.ts * 1000).toISOString()).toBe(
      "2025-06-30T12:00:00.000Z",
    );
  });

  it("devuelve una lista vacía si no hay contribuciones", () => {
    expect(buildCommitList({}, "msg")).toEqual([]);
  });
});

describe("generateBashScript", () => {
  const contributions = { "2025-01-01": 1, "2025-01-02": 2 };

  it("declara el total y un timestamp por commit", () => {
    const script = generateBashScript(contributions, 2025, "msg");
    const ts1 = Date.UTC(2025, 0, 1, 12) / 1000;
    const ts2 = Date.UTC(2025, 0, 2, 12) / 1000;

    expect(script).toContain("TOTAL=3\n");
    expect(script).toContain(`TIMESTAMPS=(${ts1} ${ts2} ${ts2})\n`);
  });

  it("escapa comillas y barras del mensaje para bash", () => {
    const script = generateBashScript(contributions, 2025, 'di "hola" \\o/');

    expect(script).toContain('MSG="di \\"hola\\" \\\\o/"\n');
  });

  it("escapa $ y el acento grave para que bash no los expanda", () => {
    const script = generateBashScript(contributions, 2025, "$HOME `id`");

    expect(script).toContain('MSG="\\$HOME \\`id\\`"\n');
  });

  it("fuerza el locale C para que las longitudes se cuenten en bytes", () => {
    expect(generateBashScript(contributions, 2025, "msg")).toContain(
      "export LC_ALL=C\n",
    );
  });

  it("no deja líneas en blanco dentro del stream de fast-import", () => {
    const script = generateBashScript(contributions, 2025, "msg");
    const loop = script.slice(script.indexOf("(\n"), script.indexOf(") | git"));

    expect(loop).not.toMatch(/\n\s*\n/);
  });

  it("firma con la identidad de git del usuario", () => {
    const script = generateBashScript(contributions, 2025, "msg");

    expect(script).toContain("NAME=$(git config user.name)");
    expect(script).toContain('echo "author $NAME <$EMAIL> $ts +0000"');
  });
});

describe("generatePowerShellScript", () => {
  const contributions = { "2025-01-01": 2 };

  it("emite un bloque por commit", () => {
    const script = generatePowerShellScript(contributions, 2025, "msg");

    expect(script).toContain("$total = 2\n");
    expect(script.match(/commit refs\/heads\/main/g)).toHaveLength(2);
  });

  it("escapa comillas y acentos graves del mensaje para PowerShell", () => {
    const script = generatePowerShellScript(contributions, 2025, 'di "hola" `ya`');

    expect(script).toContain('$msg = "di `"hola`" ``ya``"\n');
  });

  it("escapa $ para que PowerShell no lo lea como variable", () => {
    const script = generatePowerShellScript(contributions, 2025, "$HOME");

    expect(script).toContain('$msg = "`$HOME"\n');
  });

  it("cuenta los bytes en UTF-8 y separa con LF, nunca con AppendLine", () => {
    const script = generatePowerShellScript(contributions, 2025, "msg");

    expect(script).toContain("[System.Text.Encoding]::UTF8.GetByteCount($msg)");
    expect(script).not.toContain("AppendLine");
  });
});
