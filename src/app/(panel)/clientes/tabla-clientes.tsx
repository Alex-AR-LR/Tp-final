"use client";

import { useState } from "react";
import Link from "next/link";
import { ClipboardListIcon, UsersIcon } from "lucide-react";
import { AccionesFila } from "@/components/acciones-fila";
import { Buscador, normalizar } from "@/components/buscador";
import { ConfirmarEliminar } from "@/components/confirmar-eliminar";
import { TablaVacia } from "@/components/tabla-vacia";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { eliminarCliente } from "@/actions/catalogos";
import type { ClienteFila } from "@/lib/datos/catalogos";
import { FormularioCliente, NuevoCliente } from "./formulario-cliente";

export function TablaClientes({ clientes }: { clientes: ClienteFila[] }) {
  const [busqueda, setBusqueda] = useState("");
  const [editando, setEditando] = useState<ClienteFila | null>(null);
  const [eliminando, setEliminando] = useState<ClienteFila | null>(null);

  if (clientes.length === 0) {
    return (
      <TablaVacia icono={UsersIcon} titulo="Sin clientes" descripcion="Registrá el primer cliente del taller.">
        <NuevoCliente />
      </TablaVacia>
    );
  }

  const q = normalizar(busqueda);
  const filtrados = clientes.filter((c) =>
    normalizar(`${c.nombre} ${c.telefono ?? ""} ${c.email ?? ""}`).includes(q),
  );

  return (
    <>
      <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por nombre, teléfono o email…" />
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Teléfono</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Trabajos</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtrados.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.nombre}</TableCell>
                  <TableCell>{c.telefono ?? "—"}</TableCell>
                  <TableCell>{c.email ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{c.cantidadTrabajos}</Badge>
                  </TableCell>
                  <TableCell>
                    <AccionesFila onEditar={() => setEditando(c)} onEliminar={() => setEliminando(c)}>
                      <DropdownMenuItem asChild>
                        <Link href={`/trabajos?cliente=${c.id}`}>
                          <ClipboardListIcon /> Ver trabajos
                        </Link>
                      </DropdownMenuItem>
                    </AccionesFila>
                  </TableCell>
                </TableRow>
              ))}
              {filtrados.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No hay clientes que coincidan con la búsqueda.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <FormularioCliente
        cliente={editando}
        abierto={!!editando}
        onAbiertoChange={(v) => !v && setEditando(null)}
      />
      <ConfirmarEliminar
        abierto={!!eliminando}
        onAbiertoChange={(v) => !v && setEliminando(null)}
        titulo="¿Eliminar cliente?"
        descripcion={`Se eliminará "${eliminando?.nombre}". Solo es posible si no tiene trabajos registrados.`}
        accion={() => eliminarCliente(eliminando!.id)}
      />
    </>
  );
}
