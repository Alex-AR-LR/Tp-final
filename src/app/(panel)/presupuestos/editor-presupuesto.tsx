"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
  type Control,
  type UseFormSetValue,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CogIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { InputNumero } from "@/components/input-numero";
import { SelectorBusqueda } from "@/components/selector-busqueda";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { guardarPresupuesto } from "@/actions/presupuestos";
import { costoOperacion, redondear, subtotalMaterial, totalMateriales, totalOperaciones } from "@/lib/calculos";
import type { MaquinaFila, MaterialFila, OperacionFila } from "@/lib/datos/catalogos";
import { moneda } from "@/lib/formato";
import { presupuestoSchema, type PresupuestoDatos } from "@/lib/validaciones";

type Catalogos = {
  materiales: MaterialFila[];
  operaciones: OperacionFila[];
  maquinas: MaquinaFila[];
};

/** Convierte NaN (campo vacío) en 0 para mostrar subtotales parciales mientras se escribe. */
const n = (v: number | undefined) => (v === undefined || Number.isNaN(v) ? 0 : v);

export function EditorPresupuesto({
  presupuestoId,
  valores,
  catalogos,
  urlCancelar,
}: {
  presupuestoId: number | null;
  valores: PresupuestoDatos;
  catalogos: Catalogos;
  urlCancelar: string;
}) {
  const router = useRouter();
  const [pendiente, iniciar] = useTransition();
  const form = useForm<PresupuestoDatos>({
    resolver: zodResolver(presupuestoSchema),
    defaultValues: valores,
  });
  const { control, setValue } = form;

  const materiales = useFieldArray({ control, name: "materiales" });
  const operaciones = useFieldArray({ control, name: "operaciones" });

  const enviar = form.handleSubmit(
    (datos) =>
      iniciar(async () => {
        const r = await guardarPresupuesto(presupuestoId, datos);
        if (r.ok && r.datos) {
          toast.success(r.mensaje);
          router.push(`/presupuestos/${r.datos.id}`);
        } else if (!r.ok) toast.error(r.error);
      }),
    () => toast.error("Revisá los datos marcados en el formulario"),
  );

  const errorGeneral = form.formState.errors.materiales?.root ?? form.formState.errors.materiales;

  return (
    <form onSubmit={enviar} noValidate className="grid items-start gap-6 xl:grid-cols-[1fr_20rem]">
      <div className="flex min-w-0 flex-col gap-6">
        {/* ---------- Materiales ---------- */}
        <Card>
          <CardHeader>
            <CardTitle>Materiales</CardTitle>
            <CardDescription>Subtotal = cantidad × precio unitario.</CardDescription>
            <CardAction>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => materiales.append({ materialId: NaN, cantidad: NaN, precioUnitario: NaN })}
              >
                <PlusIcon /> Agregar material
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            {materiales.fields.length === 0 ? (
              <Empty>
                <EmptyHeader>
                  <EmptyTitle>Sin materiales</EmptyTitle>
                  <EmptyDescription>Agregá los materiales necesarios para el trabajo.</EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-56">Material</TableHead>
                    <TableHead className="w-36">Cantidad</TableHead>
                    <TableHead className="w-44">Precio unitario</TableHead>
                    <TableHead className="text-right">Subtotal</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {materiales.fields.map((fila, i) => (
                    <FilaMaterial
                      key={fila.id}
                      indice={i}
                      control={control}
                      setValue={setValue}
                      catalogo={catalogos.materiales}
                      onQuitar={() => materiales.remove(i)}
                    />
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* ---------- Operaciones ---------- */}
        <Card>
          <CardHeader>
            <CardTitle>Operaciones</CardTitle>
            <CardDescription>
              Costo = tiempo estimado × tarifa por hora. Las máquinas se registran como recurso utilizado.
            </CardDescription>
            <CardAction>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  operaciones.append({ operacionId: NaN, tiempoEstimado: NaN, tarifaHoraAplicada: NaN, maquinas: [] })
                }
              >
                <PlusIcon /> Agregar operación
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            {operaciones.fields.length === 0 ? (
              <Empty>
                <EmptyHeader>
                  <EmptyTitle>Sin operaciones</EmptyTitle>
                  <EmptyDescription>Agregá las operaciones de mecanizado y el tiempo estimado de cada una.</EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <FieldGroup>
                {operaciones.fields.map((fila, i) => (
                  <BloqueOperacion
                    key={fila.id}
                    indice={i}
                    control={control}
                    setValue={setValue}
                    catalogos={catalogos}
                    onQuitar={() => operaciones.remove(i)}
                    separador={i > 0}
                  />
                ))}
              </FieldGroup>
            )}
          </CardContent>
        </Card>

        {/* ---------- Observaciones ---------- */}
        <Card>
          <CardHeader>
            <CardTitle>Observaciones</CardTitle>
            <CardDescription>Plazo de entrega, condiciones, aclaraciones para el cliente, etc.</CardDescription>
          </CardHeader>
          <CardContent>
            <Controller
              name="observaciones"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <Textarea {...field} rows={3} placeholder="Opcional" aria-invalid={fieldState.invalid} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </CardContent>
        </Card>
      </div>

      {/* ---------- Resumen ---------- */}
      <div className="xl:sticky xl:top-6">
        <Resumen control={control}>
          {errorGeneral?.message && <FieldError>{errorGeneral.message}</FieldError>}
          <Button type="submit" className="w-full" disabled={pendiente}>
            {pendiente && <Spinner />}
            Guardar presupuesto
          </Button>
          <Button type="button" variant="outline" className="w-full" asChild>
            <Link href={urlCancelar}>Cancelar</Link>
          </Button>
        </Resumen>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------------------

function FilaMaterial({
  indice,
  control,
  setValue,
  catalogo,
  onQuitar,
}: {
  indice: number;
  control: Control<PresupuestoDatos>;
  setValue: UseFormSetValue<PresupuestoDatos>;
  catalogo: MaterialFila[];
  onQuitar: () => void;
}) {
  const linea = useWatch({ control, name: `materiales.${indice}` });
  const material = catalogo.find((m) => m.id === linea?.materialId);
  const subtotal = subtotalMaterial({ cantidad: n(linea?.cantidad), precioUnitario: n(linea?.precioUnitario) });

  return (
    <TableRow>
      <TableCell className="align-top">
        <Controller
          name={`materiales.${indice}.materialId`}
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <SelectorBusqueda
                opciones={catalogo.map((m) => ({ id: m.id, etiqueta: m.nombre, detalle: m.unidadMedida }))}
                valor={Number.isNaN(field.value) ? undefined : field.value}
                onCambiar={(id) => {
                  field.onChange(id);
                  // Precarga el precio de referencia del catálogo (se puede modificar).
                  const elegido = catalogo.find((m) => m.id === id);
                  if (elegido) setValue(`materiales.${indice}.precioUnitario`, elegido.precioReferencia, { shouldValidate: true });
                }}
                placeholder="Seleccioná un material"
                aria-label="Material"
                textoVacio="No hay materiales cargados"
                invalido={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </TableCell>
      <TableCell className="align-top">
        <Controller
          name={`materiales.${indice}.cantidad`}
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <InputNumero
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                sufijo={material?.unidadMedida}
                aria-label="Cantidad"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </TableCell>
      <TableCell className="align-top">
        <Controller
          name={`materiales.${indice}.precioUnitario`}
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <InputNumero
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                prefijo="$"
                aria-label="Precio unitario"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </TableCell>
      <TableCell className="text-right align-top tabular-nums">{moneda(subtotal)}</TableCell>
      <TableCell className="align-top">
        <Button type="button" variant="ghost" size="icon-sm" onClick={onQuitar} aria-label="Quitar material">
          <Trash2Icon />
        </Button>
      </TableCell>
    </TableRow>
  );
}

// ---------------------------------------------------------------------------

function BloqueOperacion({
  indice,
  control,
  setValue,
  catalogos,
  onQuitar,
  separador,
}: {
  indice: number;
  control: Control<PresupuestoDatos>;
  setValue: UseFormSetValue<PresupuestoDatos>;
  catalogos: Catalogos;
  onQuitar: () => void;
  separador: boolean;
}) {
  const linea = useWatch({ control, name: `operaciones.${indice}` });
  const costo = costoOperacion({ tiempoEstimado: n(linea?.tiempoEstimado), tarifaHoraAplicada: n(linea?.tarifaHoraAplicada) });
  const maquinas = useFieldArray({ control, name: `operaciones.${indice}.maquinas` });

  return (
    <>
      {separador && <FieldSeparator />}
      <FieldSet>
        <div className="flex items-center justify-between gap-2">
          <FieldLegend variant="label">Operación {indice + 1}</FieldLegend>
          <div className="flex items-center gap-2">
            <span className="text-sm tabular-nums">{moneda(costo)}</span>
            <Button type="button" variant="ghost" size="icon-sm" onClick={onQuitar} aria-label="Quitar operación">
              <Trash2Icon />
            </Button>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-[1fr_9rem_11rem]">
          <Controller
            name={`operaciones.${indice}.operacionId`}
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`op-${indice}-operacion`}>Operación</FieldLabel>
                <SelectorBusqueda
                  id={`op-${indice}-operacion`}
                  opciones={catalogos.operaciones.map((o) => ({ id: o.id, etiqueta: o.nombre, detalle: `${moneda(o.tarifaHora)}/h` }))}
                  valor={Number.isNaN(field.value) ? undefined : field.value}
                  onCambiar={(id) => {
                    field.onChange(id);
                    const elegida = catalogos.operaciones.find((o) => o.id === id);
                    if (elegida) setValue(`operaciones.${indice}.tarifaHoraAplicada`, elegida.tarifaHora, { shouldValidate: true });
                  }}
                  placeholder="Seleccioná una operación"
                  textoVacio="No hay operaciones cargadas"
                  invalido={fieldState.invalid}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            name={`operaciones.${indice}.tiempoEstimado`}
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`op-${indice}-tiempo`}>Tiempo estimado</FieldLabel>
                <InputNumero
                  id={`op-${indice}-tiempo`}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  sufijo="h"
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            name={`operaciones.${indice}.tarifaHoraAplicada`}
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`op-${indice}-tarifa`}>Tarifa aplicada</FieldLabel>
                <InputNumero
                  id={`op-${indice}-tarifa`}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  prefijo="$"
                  sufijo="/ h"
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        </div>

        {/* Máquinas utilizadas en la operación */}
        <Field>
          <FieldLabel>Máquinas utilizadas</FieldLabel>
          {maquinas.fields.length === 0 && (
            <FieldDescription>Ninguna máquina asignada a esta operación.</FieldDescription>
          )}
          {maquinas.fields.map((fila, j) => (
            <div key={fila.id} className="grid items-start gap-2 md:grid-cols-[1fr_9rem_auto]">
              <Controller
                name={`operaciones.${indice}.maquinas.${j}.maquinaId`}
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <SelectorBusqueda
                      opciones={catalogos.maquinas.map((m) => ({ id: m.id, etiqueta: m.nombre }))}
                      valor={Number.isNaN(field.value) ? undefined : field.value}
                      onCambiar={field.onChange}
                      placeholder="Seleccioná una máquina"
                      aria-label="Máquina"
                      textoVacio="No hay máquinas cargadas"
                      invalido={fieldState.invalid}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
              <Controller
                name={`operaciones.${indice}.maquinas.${j}.tiempoUso`}
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <InputNumero
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      sufijo="h"
                      aria-label="Tiempo de uso"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
              <Button type="button" variant="ghost" size="icon" onClick={() => maquinas.remove(j)} aria-label="Quitar máquina">
                <Trash2Icon />
              </Button>
            </div>
          ))}
          <div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() =>
                maquinas.append({
                  maquinaId: NaN,
                  // Por defecto, el tiempo de uso es el tiempo estimado de la operación.
                  tiempoUso: n(linea?.tiempoEstimado) || NaN,
                })
              }
            >
              <CogIcon /> Agregar máquina
            </Button>
          </div>
        </Field>
      </FieldSet>
    </>
  );
}

// ---------------------------------------------------------------------------

function Resumen({ control, children }: { control: Control<PresupuestoDatos>; children: React.ReactNode }) {
  const [materiales, operaciones] = useWatch({ control, name: ["materiales", "operaciones"] });
  const subMateriales = totalMateriales(
    (materiales ?? []).map((m) => ({ cantidad: n(m.cantidad), precioUnitario: n(m.precioUnitario) })),
  );
  const subOperaciones = totalOperaciones(
    (operaciones ?? []).map((o) => ({ tiempoEstimado: n(o.tiempoEstimado), tarifaHoraAplicada: n(o.tarifaHoraAplicada) })),
  );
  const horas = (operaciones ?? []).reduce((s, o) => s + n(o.tiempoEstimado), 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Resumen</CardTitle>
        <CardDescription>Se recalcula automáticamente.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm">
        <div className="flex justify-between gap-4">
          <span>Materiales ({materiales?.length ?? 0})</span>
          <span className="tabular-nums">{moneda(subMateriales)}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span>Operaciones ({operaciones?.length ?? 0} · {horas.toLocaleString("es-AR")} h)</span>
          <span className="tabular-nums">{moneda(subOperaciones)}</span>
        </div>
        <Separator />
        <div className="flex justify-between gap-4 text-base font-semibold">
          <span>Total</span>
          <span className="tabular-nums">{moneda(redondear(subMateriales + subOperaciones))}</span>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-2">{children}</CardFooter>
    </Card>
  );
}
