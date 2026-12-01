"use client";

import { useEffect, useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PlusIcon } from "lucide-react";
import { toast } from "sonner";
import { DialogoFormulario } from "@/components/dialogo-formulario";
import { InputNumero } from "@/components/input-numero";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { guardarOperacion } from "@/actions/catalogos";
import type { OperacionFila } from "@/lib/datos/catalogos";
import { operacionSchema, type OperacionDatos } from "@/lib/validaciones";

const valoresIniciales = (o?: OperacionFila | null): OperacionDatos => ({
  nombre: o?.nombre ?? "",
  tarifaHora: o?.tarifaHora ?? NaN,
});

export function FormularioOperacion({
  operacion,
  abierto,
  onAbiertoChange,
}: {
  operacion?: OperacionFila | null;
  abierto: boolean;
  onAbiertoChange: (abierto: boolean) => void;
}) {
  const [pendiente, iniciar] = useTransition();
  const form = useForm<OperacionDatos>({
    resolver: zodResolver(operacionSchema),
    defaultValues: valoresIniciales(operacion),
  });

  useEffect(() => {
    if (abierto) form.reset(valoresIniciales(operacion));
  }, [abierto, operacion, form]);

  const enviar = form.handleSubmit((datos) =>
    iniciar(async () => {
      const r = await guardarOperacion(operacion?.id ?? null, datos);
      if (r.ok) {
        toast.success(r.mensaje);
        onAbiertoChange(false);
      } else toast.error(r.error);
    }),
  );

  return (
    <DialogoFormulario
      abierto={abierto}
      onAbiertoChange={onAbiertoChange}
      titulo={operacion ? "Editar operación" : "Nueva operación"}
      descripcion="Operación de mecanizado y su tarifa por hora de trabajo."
      onSubmit={enviar}
      pendiente={pendiente}
    >
      <Controller
        name="nombre"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="nombre">Nombre</FieldLabel>
            <Input {...field} id="nombre" placeholder="Ej.: Cilindrado, Roscado…" aria-invalid={fieldState.invalid} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        name="tarifaHora"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="tarifaHora">Tarifa por hora</FieldLabel>
            <InputNumero
              id="tarifaHora"
              prefijo="$"
              sufijo="/ h"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              aria-invalid={fieldState.invalid}
            />
            <FieldDescription>Valor sugerido; se puede ajustar en cada presupuesto.</FieldDescription>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </DialogoFormulario>
  );
}

export function NuevaOperacion() {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <Button onClick={() => setAbierto(true)}>
        <PlusIcon /> Nueva operación
      </Button>
      <FormularioOperacion abierto={abierto} onAbiertoChange={setAbierto} />
    </>
  );
}
