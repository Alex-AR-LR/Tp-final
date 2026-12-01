// Esquemas Zod compartidos: validan los formularios en el navegador
// y vuelven a validar los datos en el servidor (Server Actions).
import { z } from "zod";

const texto = (campo: string, max = 120) =>
  z.string().trim().min(1, `${campo} es obligatorio`).max(max, `Máximo ${max} caracteres`);

const textoOpcional = (max = 500) => z.string().trim().max(max, `Máximo ${max} caracteres`);

// Números leídos de un <input type="number">: si el campo queda vacío llega NaN,
// que z.number() rechaza con el mensaje "es obligatorio".
const numeroPositivo = (campo: string) =>
  z
    .number({ error: `${campo} es obligatorio` })
    .positive(`${campo} debe ser mayor a 0`)
    .max(1_000_000, `${campo} es demasiado grande`);

const importe = (campo: string) =>
  z
    .number({ error: `${campo} es obligatorio` })
    .nonnegative(`${campo} no puede ser negativo`)
    .max(9_999_999_999, `${campo} es demasiado grande`);

const id = (campo: string) =>
  z.number({ error: `Seleccioná ${campo}` }).int().positive(`Seleccioná ${campo}`);

// ---------- Acceso ----------

export const loginSchema = z.object({
  email: z.email("Ingresá un email válido"),
  password: z.string().min(1, "Ingresá la contraseña"),
});
export type LoginDatos = z.infer<typeof loginSchema>;

// ---------- Catálogos ----------

export const clienteSchema = z.object({
  nombre: texto("El nombre"),
  telefono: textoOpcional(40),
  email: textoOpcional(120).refine(
    (v) => v === "" || z.email().safeParse(v).success,
    "Ingresá un email válido",
  ),
});
export type ClienteDatos = z.infer<typeof clienteSchema>;

export const materialSchema = z.object({
  nombre: texto("El nombre"),
  unidadMedida: texto("La unidad de medida", 30),
  precioReferencia: importe("El precio de referencia"),
});
export type MaterialDatos = z.infer<typeof materialSchema>;

export const operacionSchema = z.object({
  nombre: texto("El nombre"),
  tarifaHora: importe("La tarifa por hora"),
});
export type OperacionDatos = z.infer<typeof operacionSchema>;

export const maquinaSchema = z.object({
  nombre: texto("El nombre"),
  descripcion: textoOpcional(500),
});
export type MaquinaDatos = z.infer<typeof maquinaSchema>;

// ---------- Trabajos ----------

export const trabajoSchema = z.object({
  clienteId: id("un cliente"),
  descripcion: texto("La descripción", 1000),
});
export type TrabajoDatos = z.infer<typeof trabajoSchema>;

// ---------- Presupuestos ----------

export const estadosPresupuesto = ["PENDIENTE", "ACEPTADO", "RECHAZADO"] as const;
export const estadoSchema = z.enum(estadosPresupuesto);
export type Estado = z.infer<typeof estadoSchema>;

const lineaMaterialSchema = z.object({
  materialId: id("un material"),
  cantidad: numeroPositivo("La cantidad"),
  precioUnitario: importe("El precio unitario"),
});

const lineaMaquinaSchema = z.object({
  maquinaId: id("una máquina"),
  tiempoUso: numeroPositivo("El tiempo de uso"),
});

const lineaOperacionSchema = z.object({
  operacionId: id("una operación"),
  tiempoEstimado: numeroPositivo("El tiempo estimado"),
  tarifaHoraAplicada: importe("La tarifa"),
  maquinas: z.array(lineaMaquinaSchema),
});

export const presupuestoSchema = z
  .object({
    trabajoId: id("un trabajo"),
    observaciones: textoOpcional(1000),
    materiales: z.array(lineaMaterialSchema),
    operaciones: z.array(lineaOperacionSchema),
  })
  .refine((p) => p.materiales.length + p.operaciones.length > 0, {
    message: "Agregá al menos un material u operación",
    path: ["materiales"],
  });
export type PresupuestoDatos = z.infer<typeof presupuestoSchema>;
