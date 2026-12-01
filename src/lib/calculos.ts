// Cálculos del presupuesto (funciones puras, sin acceso a base de datos).
// Se usan en el navegador para mostrar el total en vivo y en el servidor
// para guardar los importes: el servidor siempre recalcula, no confía en el cliente.
//
// Total = Σ (cantidad × precio unitario) + Σ (tiempo estimado × tarifa hora aplicada)
// Las máquinas se registran como recurso utilizado y no suman costo (según el diagrama ER).

/** Redondea a 2 decimales (centavos) evitando errores de coma flotante. */
export function redondear(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

export type LineaMaterial = { cantidad: number; precioUnitario: number };
export type LineaOperacion = { tiempoEstimado: number; tarifaHoraAplicada: number };

export function subtotalMaterial({ cantidad, precioUnitario }: LineaMaterial): number {
  return redondear(cantidad * precioUnitario);
}

export function costoOperacion({ tiempoEstimado, tarifaHoraAplicada }: LineaOperacion): number {
  return redondear(tiempoEstimado * tarifaHoraAplicada);
}

export function totalMateriales(lineas: LineaMaterial[]): number {
  return redondear(lineas.reduce((suma, linea) => suma + subtotalMaterial(linea), 0));
}

export function totalOperaciones(lineas: LineaOperacion[]): number {
  return redondear(lineas.reduce((suma, linea) => suma + costoOperacion(linea), 0));
}

export function totalPresupuesto(materiales: LineaMaterial[], operaciones: LineaOperacion[]): number {
  return redondear(totalMateriales(materiales) + totalOperaciones(operaciones));
}
