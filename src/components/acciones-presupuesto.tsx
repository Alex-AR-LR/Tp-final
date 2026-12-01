"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CopyIcon, EyeIcon, PencilIcon, PrinterIcon, TagIcon } from "lucide-react";
import { toast } from "sonner";
import { AccionesFila } from "@/components/acciones-fila";
import { ConfirmarEliminar } from "@/components/confirmar-eliminar";
import { etiquetaEstado } from "@/components/estado-badge";
import {
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";
import { cambiarEstado, duplicarPresupuesto, eliminarPresupuesto } from "@/actions/presupuestos";
import { estadosPresupuesto, type Estado } from "@/lib/validaciones";

/** Menú de acciones de un presupuesto (usado en el historial y en el detalle del trabajo). */
export function AccionesPresupuesto({ id, estado }: { id: number; estado: Estado }) {
  const router = useRouter();
  const [, iniciar] = useTransition();
  const [eliminando, setEliminando] = useState(false);

  function nuevoEstado(valor: string) {
    iniciar(async () => {
      const r = await cambiarEstado(id, valor as Estado);
      if (r.ok) toast.success(`Presupuesto #${id}: ${etiquetaEstado[valor as Estado].toLowerCase()}`);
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
      <AccionesFila onEliminar={() => setEliminando(true)}>
        <DropdownMenuItem asChild>
          <Link href={`/presupuestos/${id}`}>
            <EyeIcon /> Ver detalle
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={`/presupuestos/${id}/editar`}>
            <PencilIcon /> Editar
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={duplicar}>
          <CopyIcon /> Duplicar como alternativa
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={`/imprimir/${id}`} target="_blank">
            <PrinterIcon /> Imprimir
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <TagIcon /> Cambiar estado
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup value={estado} onValueChange={nuevoEstado}>
              {estadosPresupuesto.map((e) => (
                <DropdownMenuRadioItem key={e} value={e}>
                  {etiquetaEstado[e]}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </AccionesFila>
      <ConfirmarEliminar
        abierto={eliminando}
        onAbiertoChange={setEliminando}
        titulo={`¿Eliminar presupuesto #${id}?`}
        descripcion="Se eliminará el presupuesto con todos sus materiales, operaciones y máquinas. Esta acción no se puede deshacer."
        accion={() => eliminarPresupuesto(id)}
      />
    </>
  );
}
