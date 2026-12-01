"use client";

import { EllipsisIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** Menú "⋯" de cada fila de una tabla, con Editar y Eliminar (y acciones extra opcionales). */
export function AccionesFila({
  onEditar,
  onEliminar,
  children,
}: {
  onEditar?: () => void;
  onEliminar?: () => void;
  children?: React.ReactNode;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="Acciones">
          <EllipsisIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {children}
        {onEditar && (
          <DropdownMenuItem onSelect={onEditar}>
            <PencilIcon /> Editar
          </DropdownMenuItem>
        )}
        {onEliminar && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={onEliminar}>
              <Trash2Icon /> Eliminar
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
