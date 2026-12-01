import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { FileTextIcon } from "lucide-react";
import { AccionesPresupuesto } from "@/components/acciones-presupuesto";
import { Encabezado } from "@/components/encabezado";
import { EstadoBadge } from "@/components/estado-badge";
import { TablaCargando } from "@/components/tabla-cargando";
import { TablaVacia } from "@/components/tabla-vacia";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listarPresupuestos, resumenPresupuestos } from "@/lib/datos/presupuestos";
import { fecha, moneda } from "@/lib/formato";
import { estadoSchema } from "@/lib/validaciones";
import { FiltrosHistorial } from "./filtros-historial";

export const metadata: Metadata = { title: "Presupuestos" };

export default function PresupuestosPage({ searchParams }: PageProps<"/presupuestos">) {
  return (
    <>
      <Encabezado
        titulo="Presupuestos"
        descripcion="Historial de presupuestos elaborados. Para crear uno nuevo, entrá al trabajo correspondiente."
      >
        <Button variant="outline" asChild>
          <Link href="/trabajos">Ir a trabajos</Link>
        </Button>
      </Encabezado>
      <Suspense fallback={<TablaCargando filas={8} />}>
        <Historial searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Historial({ searchParams }: Pick<PageProps<"/presupuestos">, "searchParams">) {
  const params = await searchParams;
  const estado = estadoSchema.safeParse(params.estado).data;
  const busqueda = typeof params.q === "string" ? params.q : "";

  const [presupuestos, resumen] = await Promise.all([
    listarPresupuestos({ estado, busqueda: busqueda || undefined }),
    resumenPresupuestos(),
  ]);
  const conteos = {
    TODOS: resumen.pendientes + resumen.aceptados + resumen.rechazados,
    PENDIENTE: resumen.pendientes,
    ACEPTADO: resumen.aceptados,
    RECHAZADO: resumen.rechazados,
  };

  return (
    <>
      <FiltrosHistorial estado={estado ?? "TODOS"} busqueda={busqueda} conteos={conteos} />
      {presupuestos.length === 0 ? (
        <TablaVacia
          icono={FileTextIcon}
          titulo="No hay presupuestos"
          descripcion={
            conteos.TODOS === 0
              ? "Todavía no se elaboró ningún presupuesto."
              : "Ningún presupuesto coincide con los filtros seleccionados."
          }
        />
      ) : (
        <Card>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>N.º</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Trabajo</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {presupuestos.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <Button variant="link" asChild>
                        <Link href={`/presupuestos/${p.id}`}>#{p.id}</Link>
                      </Button>
                    </TableCell>
                    <TableCell>{fecha(p.fecha)}</TableCell>
                    <TableCell className="font-medium">{p.trabajo.cliente.nombre}</TableCell>
                    <TableCell className="max-w-80">
                      <Button variant="link" className="max-w-full" asChild>
                        <Link href={`/trabajos/${p.trabajo.id}`}>
                          <span className="truncate">
                            #{p.trabajo.id} · {p.trabajo.descripcion}
                          </span>
                        </Link>
                      </Button>
                    </TableCell>
                    <TableCell>
                      <EstadoBadge estado={p.estado} />
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{moneda(p.total)}</TableCell>
                    <TableCell>
                      <AccionesPresupuesto id={p.id} estado={p.estado} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </>
  );
}
