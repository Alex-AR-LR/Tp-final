"use client";

import { useEffect, useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PlusIcon } from "lucide-react";
import { toast } from "sonner";
import { DialogoFormulario } from "@/components/dialogo-formulario";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { guardarMaquina } from "@/actions/catalogos";
import type { MaquinaFila } from "@/lib/datos/catalogos";
import { maquinaSchema, type MaquinaDatos } from "@/lib/validaciones";

const valoresIniciales = (m?: MaquinaFila | null): MaquinaDatos => ({
  nombre: m?.nombre ?? "",
  descripcion: m?.descripcion ?? "",
});

export function FormularioMaquina({
  maquina,
  abierto,
  onAbiertoChange,
}: {
  maquina?: MaquinaFila | null;
  abierto: boolean;
  onAbiertoChange: (abierto: boolean) => void;
}) {
  const [pendiente, iniciar] = useTransition();
  const form = useForm<MaquinaDatos>({
    resolver: zodResolver(maquinaSchema),
    defaultValues: valoresIniciales(maquina),
  });

  useEffect(() => {
    if (abierto) form.reset(valoresIniciales(maquina));
  }, [abierto, maquina, form]);

  const enviar = form.handleSubmit((datos) =>
    iniciar(async () => {
      const r = await guardarMaquina(maquina?.id ?? null, datos);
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
      titulo={maquina ? "Editar máquina" : "Nueva máquina"}
      descripcion="Máquinas y equipos disponibles en el taller."
      onSubmit={enviar}
      pendiente={pendiente}
    >
      <Controller
        name="nombre"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="nombre">Nombre</FieldLabel>
            <Input {...field} id="nombre" placeholder="Ej.: Torno paralelo" aria-invalid={fieldState.invalid} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        name="descripcion"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="descripcion">Descripción</FieldLabel>
            <Textarea {...field} id="descripcion" placeholder="Opcional" aria-invalid={fieldState.invalid} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </DialogoFormulario>
  );
}

export function NuevaMaquina() {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <Button onClick={() => setAbierto(true)}>
        <PlusIcon /> Nueva máquina
      </Button>
      <FormularioMaquina abierto={abierto} onAbiertoChange={setAbierto} />
    </>
  );
}
