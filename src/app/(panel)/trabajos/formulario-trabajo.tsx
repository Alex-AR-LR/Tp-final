"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PlusIcon } from "lucide-react";
import { toast } from "sonner";
import { DialogoFormulario } from "@/components/dialogo-formulario";
import { SelectorBusqueda, type Opcion } from "@/components/selector-busqueda";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { guardarTrabajo } from "@/actions/trabajos";
import { trabajoSchema, type TrabajoDatos } from "@/lib/validaciones";

export type TrabajoEditable = { id: number; clienteId: number; descripcion: string };

const valoresIniciales = (t?: TrabajoEditable | null, clienteId?: number): TrabajoDatos => ({
  clienteId: t?.clienteId ?? clienteId ?? NaN,
  descripcion: t?.descripcion ?? "",
});

export function FormularioTrabajo({
  trabajo,
  clientes,
  clienteInicial,
  abierto,
  onAbiertoChange,
}: {
  trabajo?: TrabajoEditable | null;
  clientes: Opcion[];
  clienteInicial?: number;
  abierto: boolean;
  onAbiertoChange: (abierto: boolean) => void;
}) {
  const router = useRouter();
  const [pendiente, iniciar] = useTransition();
  const form = useForm<TrabajoDatos>({
    resolver: zodResolver(trabajoSchema),
    defaultValues: valoresIniciales(trabajo, clienteInicial),
  });

  useEffect(() => {
    if (abierto) form.reset(valoresIniciales(trabajo, clienteInicial));
  }, [abierto, trabajo, clienteInicial, form]);

  const enviar = form.handleSubmit((datos) =>
    iniciar(async () => {
      const r = await guardarTrabajo(trabajo?.id ?? null, datos);
      if (r.ok) {
        toast.success(r.mensaje);
        onAbiertoChange(false);
        // Al registrar un trabajo nuevo se abre su detalle para elaborar el presupuesto.
        if (!trabajo && r.datos) router.push(`/trabajos/${r.datos.id}`);
      } else toast.error(r.error);
    }),
  );

  return (
    <DialogoFormulario
      abierto={abierto}
      onAbiertoChange={onAbiertoChange}
      titulo={trabajo ? "Editar trabajo" : "Nuevo trabajo"}
      descripcion="Trabajo solicitado por un cliente. Luego podrás elaborar uno o más presupuestos para él."
      onSubmit={enviar}
      pendiente={pendiente}
    >
      <Controller
        name="clienteId"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="clienteId">Cliente</FieldLabel>
            <SelectorBusqueda
              id="clienteId"
              opciones={clientes}
              valor={Number.isNaN(field.value) ? undefined : field.value}
              onCambiar={field.onChange}
              placeholder="Seleccioná un cliente"
              textoVacio="No hay clientes. Registralos en Catálogos → Clientes."
              invalido={fieldState.invalid}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        name="descripcion"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="descripcion">Descripción del trabajo</FieldLabel>
            <Textarea
              {...field}
              id="descripcion"
              rows={4}
              placeholder="Ej.: Fabricación de 4 bujes de bronce Ø 40 x 60 mm con agujero pasante Ø 25 mm"
              aria-invalid={fieldState.invalid}
            />
            <FieldDescription>Piezas, medidas, cantidades y cualquier detalle relevante.</FieldDescription>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </DialogoFormulario>
  );
}

export function NuevoTrabajo({ clientes, clienteInicial }: { clientes: Opcion[]; clienteInicial?: number }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <Button onClick={() => setAbierto(true)}>
        <PlusIcon /> Nuevo trabajo
      </Button>
      <FormularioTrabajo
        clientes={clientes}
        clienteInicial={clienteInicial}
        abierto={abierto}
        onAbiertoChange={setAbierto}
      />
    </>
  );
}
