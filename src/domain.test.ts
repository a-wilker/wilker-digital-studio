import { describe, it, expect } from "vitest";
import { seed, totals, score, selectData } from "./domain";
import { readState, writeState } from "./store";
import { validState } from "./validation";
describe("CRM e persistência", () => {
  it("reconcilia os indicadores com a base demonstrativa completa", () => {
    const t = totals(seed(), { institution: "", campaign: "", days: 30 });
    expect(t).toMatchObject({ leads: 30, enrolled: 7, revenue: 4810, spend: 1184, retention: 80 });
    expect(t.conversion).toBeCloseTo(23.3333);
    expect(t.roi).toBeCloseTo(306.25);
    expect(t.cost).toBeCloseTo(169.142857);
  });
  it("usa os mesmos dias civis do gráfico e exclui registros futuros", () => {
    const s = seed();
    const now = new Date(2026, 11, 4, 12).getTime();
    const dates = [new Date(2026, 10, 27, 18), new Date(2026, 10, 28), new Date(now), new Date(now + 1000)];
    s.leads = dates.map((d, i) => ({ ...s.leads[0], id: String(i), createdAt: d.toISOString() }));
    s.metrics = dates.map((d, i) => ({ ...s.metrics[0], id: String(i), date: d.toISOString() }));
    const selected = selectData(s, { institution: "", campaign: "", days: 7 }, now);
    expect(selected.leads.map((l) => l.id)).toEqual(["1", "2"]);
    expect(selected.metrics.map((m) => m.id)).toEqual(["1", "2"]);
  });
  it("aceita os dados iniciais e rejeita registros incompletos", () => {
    const s = seed();
    expect(validState(s)).toBe(true);
    expect(readState({ getItem: () => JSON.stringify(s) }).error).toBe("");
    expect(validState({ ...s, leads: [{ id: "broken" }] })).toBe(false);
    expect(validState({ ...s, copies: [] })).toBe(false);
  });
  it("mantém filtros e cálculo de conversão coerentes", () => {
    const s = seed();
    const f = { institution: "school", campaign: "", days: 30 };
    const selected = selectData(s, f);
    const t = totals(s, f);
    expect(selected.leads.every((l) => l.institutionId === "school")).toBe(
      true,
    );
    expect(t.conversion).toBe((t.enrolled / t.leads) * 100);
  });
  it("trata ausência de base sem Infinity", () => {
    const s = seed();
    const t = totals(s, { institution: "none", campaign: "", days: 30 });
    expect(t.roi).toBeNull();
    expect(t.conversion).toBeNull();
    expect(t.retention).toBeNull();
  });
  it("alterar etapa atualiza matrícula e receita", () => {
    const s = seed();
    const f = { institution: "", campaign: "", days: 30 };
    const before = totals(s, f);
    s.leads[0].stage = "Matriculado";
    const after = totals(s, f);
    expect(after.enrolled).toBe(before.enrolled + 1);
    expect(after.revenue).toBeGreaterThan(before.revenue);
  });
  it("score diminui com ausência de contato", () => {
    const l = seed().leads[0];
    expect(
      score({ ...l, lastContact: new Date().toISOString() }),
    ).toBeGreaterThan(score({ ...l, lastContact: "2020-01-01" }));
  });
  it("não ignora corrupção nem falha de armazenamento", () => {
    expect(readState({ getItem: () => "{bad" }).error).not.toBe("");
    expect(
      readState({ getItem: () => JSON.stringify({ version: 2 }) }).error,
    ).not.toBe("");
    expect(() =>
      writeState(
        {
          setItem: () => {
            throw Error("quota");
          },
        },
        seed(),
      ),
    ).toThrow("quota");
  });
});
