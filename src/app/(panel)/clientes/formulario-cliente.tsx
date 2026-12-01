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
import { guardarCliente } from "@/actions/catalogos";
import type { ClienteFila } from "@/lib/datos/catalogos";
import { clienteSchema, type ClienteDatos } from "@/lib/validaciones";

const valoresIniciales = (c?: ClienteFila | null): ClienteDatos => ({
  nombre: c?.nombre ?? "",
  telefono: c?.telefono ?? "",
  email: c?.email ?? "",
});

export function FormularioCliente({
  cliente,
  abierto,
  onAbiertoChange,
}: {
  cliente?: ClienteFila | null;
  abierto: boolean;
  onAbiertoChange: (abierto: boolean) => void;
}) {
  const [pendiente, iniciar] = useTransition();
  const form = useForm<ClienteDatos>({
    resolver: zodResolver(clienteSchema),
    defaultValues: valoresIniciales(cliente),
  });

  useEffect(() => {
    if (abierto) form.reset(valoresIniciales(cliente));
  }, [abierto, cliente, form]);

  const enviar = form.handleSubmit((datos) =>
    iniciar(async () => {
      const r = await guardarCliente(cliente?.id ?? null, datos);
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
      titulo={cliente ? "Editar cliente" : "Nuevo cliente"}
      descripcion="Datos de contacto del cliente del taller."
      onSubmit={enviar}
      pendiente={pendiente}
    >
      <Controller
        name="nombre"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="nombre">Nombre</FieldLabel>
            <Input {...field} id="nombre" placeholder="Nombre o razón social" aria-invalid={fieldState.invalid} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        name="telefono"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="telefono">Teléfono</FieldLabel>
            <Input {...field} id="telefono" type="tel" placeholder="Opcional" aria-invalid={fieldState.invalid} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        name="email"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input {...field} id="email" type="email" placeholder="Opcional" aria-invalid={fieldState.invalid} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </DialogoFormulario>
  );
}

export function NuevoCliente() {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <Button onClick={() => setAbierto(true)}>
        <PlusIcon /> Nuevo cliente
      </Button>
      <FormularioCliente abierto={abierto} onAbiertoChange={setAbierto} />
    </>
  );
}
