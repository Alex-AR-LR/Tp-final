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
import { guardarMaterial } from "@/actions/catalogos";
import type { MaterialFila } from "@/lib/datos/catalogos";
import { materialSchema, type MaterialDatos } from "@/lib/validaciones";

const valoresIniciales = (m?: MaterialFila | null): MaterialDatos => ({
  nombre: m?.nombre ?? "",
  unidadMedida: m?.unidadMedida ?? "",
  precioReferencia: m?.precioReferencia ?? NaN,
});

export function FormularioMaterial({
  material,
  abierto,
  onAbiertoChange,
}: {
  material?: MaterialFila | null;
  abierto: boolean;
  onAbiertoChange: (abierto: boolean) => void;
}) {
  const [pendiente, iniciar] = useTransition();
  const form = useForm<MaterialDatos>({
    resolver: zodResolver(materialSchema),
    defaultValues: valoresIniciales(material),
  });

  useEffect(() => {
    if (abierto) form.reset(valoresIniciales(material));
  }, [abierto, material, form]);

  const enviar = form.handleSubmit((datos) =>
    iniciar(async () => {
      const r = await guardarMaterial(material?.id ?? null, datos);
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
      titulo={material ? "Editar material" : "Nuevo material"}
      descripcion="Materia prima utilizada en los trabajos."
      onSubmit={enviar}
      pendiente={pendiente}
    >
      <Controller
        name="nombre"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="nombre">Nombre</FieldLabel>
            <Input {...field} id="nombre" placeholder='Ej.: Barra acero SAE 1045 Ø 1"' aria-invalid={fieldState.invalid} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          name="unidadMedida"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="unidadMedida">Unidad de medida</FieldLabel>
              <Input {...field} id="unidadMedida" placeholder="m, kg, unidad…" aria-invalid={fieldState.invalid} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="precioReferencia"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="precioReferencia">Precio de referencia</FieldLabel>
              <InputNumero
                id="precioReferencia"
                prefijo="$"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                aria-invalid={fieldState.invalid}
              />
              <FieldDescription>Por unidad de medida.</FieldDescription>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
    </DialogoFormulario>
  );
}

export function NuevoMaterial() {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <Button onClick={() => setAbierto(true)}>
        <PlusIcon /> Nuevo material
      </Button>
      <FormularioMaterial abierto={abierto} onAbiertoChange={setAbierto} />
    </>
  );
}
