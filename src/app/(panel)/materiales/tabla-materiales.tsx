"use client";

import { useState } from "react";
import { BoxesIcon } from "lucide-react";
import { AccionesFila } from "@/components/acciones-fila";
import { Buscador, normalizar } from "@/components/buscador";
import { ConfirmarEliminar } from "@/components/confirmar-eliminar";
import { TablaVacia } from "@/components/tabla-vacia";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { eliminarMaterial } from "@/actions/catalogos";
import type { MaterialFila } from "@/lib/datos/catalogos";
import { moneda } from "@/lib/formato";
import { FormularioMaterial, NuevoMaterial } from "./formulario-material";

export function TablaMateriales({ materiales }: { materiales: MaterialFila[] }) {
  const [busqueda, setBusqueda] = useState("");
  const [editando, setEditando] = useState<MaterialFila | null>(null);
  const [eliminando, setEliminando] = useState<MaterialFila | null>(null);

  if (materiales.length === 0) {
    return (
      <TablaVacia icono={BoxesIcon} titulo="Sin materiales" descripcion="Cargá los materiales que usa el taller.">
        <NuevoMaterial />
      </TablaVacia>
    );
  }

  const q = normalizar(busqueda);
  const filtrados = materiales.filter((m) => normalizar(`${m.nombre} ${m.unidadMedida}`).includes(q));

  return (
    <>
      <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar material…" />
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Unidad</TableHead>
                <TableHead className="text-right">Precio de referencia</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtrados.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="font-medium">{m.nombre}</TableCell>
                  <TableCell>{m.unidadMedida}</TableCell>
                  <TableCell className="text-right tabular-nums">{moneda(m.precioReferencia)}</TableCell>
                  <TableCell>
                    <AccionesFila onEditar={() => setEditando(m)} onEliminar={() => setEliminando(m)} />
                  </TableCell>
                </TableRow>
              ))}
              {filtrados.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    No hay materiales que coincidan con la búsqueda.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <FormularioMaterial
        material={editando}
        abierto={!!editando}
        onAbiertoChange={(v) => !v && setEditando(null)}
      />
      <ConfirmarEliminar
        abierto={!!eliminando}
        onAbiertoChange={(v) => !v && setEliminando(null)}
        titulo="¿Eliminar material?"
        descripcion={`Se eliminará "${eliminando?.nombre}". No es posible si ya se usó en algún presupuesto.`}
        accion={() => eliminarMaterial(eliminando!.id)}
      />
    </>
  );
}
