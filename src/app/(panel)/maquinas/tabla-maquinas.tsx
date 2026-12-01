"use client";

import { useState } from "react";
import { CogIcon } from "lucide-react";
import { AccionesFila } from "@/components/acciones-fila";
import { ConfirmarEliminar } from "@/components/confirmar-eliminar";
import { TablaVacia } from "@/components/tabla-vacia";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { eliminarMaquina } from "@/actions/catalogos";
import type { MaquinaFila } from "@/lib/datos/catalogos";
import { FormularioMaquina, NuevaMaquina } from "./formulario-maquina";

export function TablaMaquinas({ maquinas }: { maquinas: MaquinaFila[] }) {
  const [editando, setEditando] = useState<MaquinaFila | null>(null);
  const [eliminando, setEliminando] = useState<MaquinaFila | null>(null);

  if (maquinas.length === 0) {
    return (
      <TablaVacia icono={CogIcon} titulo="Sin máquinas" descripcion="Cargá las máquinas disponibles en el taller.">
        <NuevaMaquina />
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
                <TableHead>Máquina</TableHead>
                <TableHead>Descripción</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {maquinas.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="font-medium">{m.nombre}</TableCell>
                  <TableCell className="whitespace-normal">{m.descripcion ?? "—"}</TableCell>
                  <TableCell>
                    <AccionesFila onEditar={() => setEditando(m)} onEliminar={() => setEliminando(m)} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <FormularioMaquina
        maquina={editando}
        abierto={!!editando}
        onAbiertoChange={(v) => !v && setEditando(null)}
      />
      <ConfirmarEliminar
        abierto={!!eliminando}
        onAbiertoChange={(v) => !v && setEliminando(null)}
        titulo="¿Eliminar máquina?"
        descripcion={`Se eliminará "${eliminando?.nombre}". No es posible si ya se usó en algún presupuesto.`}
        accion={() => eliminarMaquina(eliminando!.id)}
      />
    </>
  );
}
