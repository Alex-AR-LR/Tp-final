"use client";

import { useState } from "react";
import Link from "next/link";
import { ClipboardListIcon, EyeIcon } from "lucide-react";
import { AccionesFila } from "@/components/acciones-fila";
import { Buscador, normalizar } from "@/components/buscador";
import { TablaVacia } from "@/components/tabla-vacia";
import type { Opcion } from "@/components/selector-busqueda";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { TrabajoFila } from "@/lib/datos/trabajos";
import { fecha } from "@/lib/formato";
import { FormularioTrabajo, NuevoTrabajo, type TrabajoEditable } from "./formulario-trabajo";

export function TablaTrabajos({
  trabajos,
  clientes,
  clienteFiltro,
}: {
  trabajos: TrabajoFila[];
  clientes: Opcion[];
  clienteFiltro?: number;
}) {
  const [busqueda, setBusqueda] = useState("");
  const [editando, setEditando] = useState<TrabajoEditable | null>(null);

  if (trabajos.length === 0) {
    return (
      <TablaVacia
        icono={ClipboardListIcon}
        titulo="Sin trabajos"
        descripcion={
          clientes.length === 0
            ? "Primero registrá un cliente en Catálogos → Clientes."
            : "Registrá el primer trabajo solicitado por un cliente."
        }
      >
        {clientes.length > 0 && <NuevoTrabajo clientes={clientes} clienteInicial={clienteFiltro} />}
      </TablaVacia>
    );
  }

  const q = normalizar(busqueda);
  const filtrados = trabajos.filter((t) => normalizar(`${t.cliente.nombre} ${t.descripcion} ${t.id}`).includes(q));

  return (
    <>
      <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por cliente o descripción…" />
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>N.º</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Descripción</TableHead>
                <TableHead>Registro</TableHead>
                <TableHead>Presupuestos</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtrados.map((t) => (
                <TableRow key={t.id}>
                  <TableCell>
                    <Button variant="link" asChild>
                      <Link href={`/trabajos/${t.id}`}>#{t.id}</Link>
                    </Button>
                  </TableCell>
                  <TableCell className="font-medium">{t.cliente.nombre}</TableCell>
                  <TableCell className="max-w-96 truncate">{t.descripcion}</TableCell>
                  <TableCell>{fecha(t.fechaRegistro)}</TableCell>
                  <TableCell>
                    {t.cantidadPresupuestos === 0 ? (
                      <Badge variant="outline">Sin presupuesto</Badge>
                    ) : (
                      <Badge variant={t.tieneAceptado ? "default" : "secondary"}>
                        {t.cantidadPresupuestos} {t.cantidadPresupuestos === 1 ? "alternativa" : "alternativas"}
                        {t.tieneAceptado && " · aceptado"}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <AccionesFila
                      onEditar={() =>
                        setEditando({ id: t.id, clienteId: t.clienteId, descripcion: t.descripcion })
                      }
                    >
                      <DropdownMenuItem asChild>
                        <Link href={`/trabajos/${t.id}`}>
                          <EyeIcon /> Ver detalle
                        </Link>
                      </DropdownMenuItem>
                    </AccionesFila>
                  </TableCell>
                </TableRow>
              ))}
              {filtrados.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                    No hay trabajos que coincidan con la búsqueda.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <FormularioTrabajo
        trabajo={editando}
        clientes={clientes}
        abierto={!!editando}
        onAbiertoChange={(v) => !v && setEditando(null)}
      />
    </>
  );
}
