"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Spinner } from "@/components/ui/spinner";
import type { Resultado } from "@/lib/resultado";

/** Diálogo de confirmación reutilizable para eliminar cualquier registro. */
export function ConfirmarEliminar({
  abierto,
  onAbiertoChange,
  titulo,
  descripcion,
  accion,
  onEliminado,
}: {
  abierto: boolean;
  onAbiertoChange: (abierto: boolean) => void;
  titulo: string;
  descripcion: string;
  accion: () => Promise<Resultado>;
  onEliminado?: () => void;
}) {
  const [pendiente, iniciar] = useTransition();

  function confirmar(e: React.MouseEvent) {
    e.preventDefault(); // mantener abierto mientras se procesa
    iniciar(async () => {
      const r = await accion();
      if (r.ok) {
        toast.success(r.mensaje);
        onAbiertoChange(false);
        onEliminado?.();
      } else {
        toast.error(r.error);
        onAbiertoChange(false);
      }
    });
  }

  return (
    <AlertDialog open={abierto} onOpenChange={onAbiertoChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{titulo}</AlertDialogTitle>
          <AlertDialogDescription>{descripcion}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pendiente}>Cancelar</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={confirmar} disabled={pendiente}>
            {pendiente && <Spinner />}
            Eliminar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
