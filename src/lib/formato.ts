const formatoMoneda = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 2,
});

const formatoNumero = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 3 });

const formatoFecha = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "America/Argentina/Buenos_Aires",
});

export function moneda(valor: number): string {
  return formatoMoneda.format(valor);
}

export function numero(valor: number): string {
  return formatoNumero.format(valor);
}

export function fecha(valor: Date | string): string {
  return formatoFecha.format(new Date(valor));
}

/** Horas decimales legibles: 1.5 → "1,5 h" */
export function horas(valor: number): string {
  return `${formatoNumero.format(valor)} h`;
}
