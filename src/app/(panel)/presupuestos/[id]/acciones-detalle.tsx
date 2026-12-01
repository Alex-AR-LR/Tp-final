"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CopyIcon, PencilIcon, PrinterIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { ConfirmarEliminar } from "@/components/confirmar-eliminar";
import { etiquetaEstado } from "@/components/estado-badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cambiarEstado, duplicarPresupuesto, eliminarPresupuesto } from "@/actions/presupuestos";
import { estadosPresupuesto, type Estado } from "@/lib/validaciones";

export function AccionesDetalle({ id, estado, trabajoId }: { id: number; estado: Estado; trabajoId: number }) {
  const router = useRouter();
  const [pendiente, iniciar] = useTransition();
  const [eliminando, setEliminando] = useState(false);

  function nuevoEstado(valor: string) {
    iniciar(async () => {
      const r = await cambiarEstado(id, valor as Estado);
      if (r.ok) toast.success(`Estado: ${etiquetaEstado[valor as Estado]}`);
      else toast.error(r.error);
    });
  }

  function duplicar() {
    iniciar(async () => {
      const r = await duplicarPresupuesto(id);
      if (r.ok && r.datos) {
        toast.success(r.mensaje);
        router.push(`/presupuestos/${r.datos.id}/editar`);
      } else if (!r.ok) toast.error(r.error);
    });
  }

  return (
    <>
      <Select value={estado} onValueChange={nuevoEstado} disabled={pendiente}>
        <SelectTrigger aria-label="Estado del presupuesto">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {estadosPresupuesto.map((e) => (
            <SelectItem key={e} value={e}>
              {etiquetaEstado[e]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button variant="outline" onClick={() => setEliminando(true)}>
        <Trash2Icon /> Eliminar
      </Button>
      <Button variant="outline" onClick={duplicar} disabled={pendiente}>
        <CopyIcon /> Duplicar
      </Button>
      <Button variant="outline" asChild>
        <Link href={`/imprimir/${id}`} target="_blank">
          <PrinterIcon /> Imprimir
        </Link>
      </Button>
      <Button asChild>
        <Link href={`/presupuestos/${id}/editar`}>
          <PencilIcon /> Editar
        </Link>
      </Button>
      <ConfirmarEliminar
        abierto={eliminando}
        onAbiertoChange={setEliminando}
        titulo={`¿Eliminar presupuesto #${id}?`}
        descripcion="Se eliminará el presupuesto con todos sus materiales, operaciones y máquinas. Esta acción no se puede deshacer."
        accion={() => eliminarPresupuesto(id)}
        onEliminado={() => router.push(`/trabajos/${trabajoId}`)}
      />
    </>
  );
}
