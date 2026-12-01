import { describe, expect, it } from "vitest";
import {
  costoOperacion,
  redondear,
  subtotalMaterial,
  totalMateriales,
  totalOperaciones,
  totalPresupuesto,
} from "./calculos";

describe("redondear", () => {
  it("redondea a centavos", () => {
    expect(redondear(1.005)).toBe(1.01);
    expect(redondear(0.1 + 0.2)).toBe(0.3);
    expect(redondear(10)).toBe(10);
  });
});

describe("subtotalMaterial", () => {
  it("multiplica cantidad por precio unitario", () => {
    expect(subtotalMaterial({ cantidad: 2.5, precioUnitario: 1200 })).toBe(3000);
  });

  it("admite cantidades decimales con precio con centavos", () => {
    expect(subtotalMaterial({ cantidad: 0.333, precioUnitario: 99.99 })).toBe(33.3);
  });
});

describe("costoOperacion", () => {
  it("multiplica tiempo estimado por tarifa hora aplicada", () => {
    expect(costoOperacion({ tiempoEstimado: 1.5, tarifaHoraAplicada: 8000 })).toBe(12000);
  });
});

describe("totales", () => {
  const materiales = [
    { cantidad: 2, precioUnitario: 1500 }, // 3000
    { cantidad: 0.5, precioUnitario: 4200.5 }, // 2100.25
  ];
  const operaciones = [
    { tiempoEstimado: 2, tarifaHoraAplicada: 7000 }, // 14000
    { tiempoEstimado: 0.25, tarifaHoraAplicada: 9000 }, // 2250
  ];

  it("suma los materiales", () => {
    expect(totalMateriales(materiales)).toBe(5100.25);
  });

  it("suma las operaciones", () => {
    expect(totalOperaciones(operaciones)).toBe(16250);
  });

  it("calcula el total del presupuesto", () => {
    expect(totalPresupuesto(materiales, operaciones)).toBe(21350.25);
  });

  it("devuelve 0 sin líneas", () => {
    expect(totalPresupuesto([], [])).toBe(0);
  });
});
