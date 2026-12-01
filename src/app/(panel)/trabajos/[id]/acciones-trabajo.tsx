"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PencilIcon, Trash2Icon } from "lucide-react";
import { ConfirmarEliminar } from "@/components/confirmar-eliminar";
import type { Opcion } from "@/components/selector-busqueda";
import { Button } from "@/components/ui/button";
import { eliminarTrabajo } from "@/actions/trabajos";
import { FormularioTrabajo, type TrabajoEditable } from "../formulario-trabajo";

export function AccionesTrabajo({
  trabajo,
  clientes,
  cantidadPresupuestos,
}: {
  trabajo: TrabajoEditable;
  clientes: Opcion[];
  cantidadPresupuestos: number;
}) {
  const router = useRouter();
  const [editando, setEditando] = useState(false);
  const [eliminando, setEliminando] = useState(false);

  return (
    <>
      <Button variant="outline" onClick={() => setEditando(true)}>
        <PencilIcon /> Editar
      </Button>
      <Button variant="outline" onClick={() => setEliminando(true)}>
        <Trash2Icon /> Eliminar
      </Button>
      <FormularioTrabajo trabajo={trabajo} clientes={clientes} abierto={editando} onAbiertoChange={setEditando} />
      <ConfirmarEliminar
        abierto={eliminando}
        onAbiertoChange={setEliminando}
        titulo={`¿Eliminar trabajo #${trabajo.id}?`}
        descripcion={
          cantidadPresupuestos > 0
            ? `También se eliminarán sus ${cantidadPresupuestos} presupuesto(s). Esta acción no se puede deshacer.`
            : "Esta acción no se puede deshacer."
        }
        accion={() => eliminarTrabajo(trabajo.id)}
        onEliminado={() => router.push("/trabajos")}
      />
    </>
  );
}
