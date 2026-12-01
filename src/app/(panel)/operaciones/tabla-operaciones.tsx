"use client";

import { useState } from "react";
import { WrenchIcon } from "lucide-react";
import { AccionesFila } from "@/components/acciones-fila";
import { ConfirmarEliminar } from "@/components/confirmar-eliminar";
import { TablaVacia } from "@/components/tabla-vacia";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { eliminarOperacion } from "@/actions/catalogos";
import type { OperacionFila } from "@/lib/datos/catalogos";
import { moneda } from "@/lib/formato";
import { FormularioOperacion, NuevaOperacion } from "./formulario-operacion";

export function TablaOperaciones({ operaciones }: { operaciones: OperacionFila[] }) {
  const [editando, setEditando] = useState<OperacionFila | null>(null);
  const [eliminando, setEliminando] = useState<OperacionFila | null>(null);

  if (operaciones.length === 0) {
    return (
      <TablaVacia icono={WrenchIcon} titulo="Sin operaciones" descripcion="Cargá las operaciones de tornería que realiza el taller.">
        <NuevaOperacion />
      </TablaVacia>
    );
  }

  return (
    <>
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Operación</TableHead>
                <TableHead className="text-right">Tarifa por hora</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {operaciones.map((o) => (
                <TableRow key={o.id}>
                  <TableCell className="font-medium">{o.nombre}</TableCell>
                  <TableCell className="text-right tabular-nums">{moneda(o.tarifaHora)}</TableCell>
                  <TableCell>
                    <AccionesFila onEditar={() => setEditando(o)} onEliminar={() => setEliminando(o)} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <FormularioOperacion
        operacion={editando}
        abierto={!!editando}
        onAbiertoChange={(v) => !v && setEditando(null)}
      />
      <ConfirmarEliminar
        abierto={!!eliminando}
        onAbiertoChange={(v) => !v && setEliminando(null)}
        titulo="¿Eliminar operación?"
        descripcion={`Se eliminará "${eliminando?.nombre}". No es posible si ya se usó en algún presupuesto.`}
        accion={() => eliminarOperacion(eliminando!.id)}
      />
    </>
  );
}
