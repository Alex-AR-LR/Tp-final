import { Suspense } from "react";
import Link from "next/link";
import { FilePlusIcon, PlusIcon } from "lucide-react";
import { Encabezado } from "@/components/encabezado";
import { EstadoBadge } from "@/components/estado-badge";
import { TablaCargando } from "@/components/tabla-cargando";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listarPresupuestos, resumenPresupuestos } from "@/lib/datos/presupuestos";
import { fecha, moneda } from "@/lib/formato";

export default function InicioPage() {
  return (
    <>
      <Encabezado titulo="Inicio" descripcion="Resumen de la actividad del taller.">
        <Button variant="outline" asChild>
          <Link href="/trabajos">
            <PlusIcon /> Nuevo trabajo
          </Link>
        </Button>
        <Button asChild>
          <Link href="/presupuestos?estado=PENDIENTE">
            <FilePlusIcon /> Ver pendientes
          </Link>
        </Button>
      </Encabezado>
      <Suspense fallback={<TarjetasCargando />}>
        <Tarjetas />
      </Suspense>
      <Suspense fallback={<TablaCargando />}>
        <UltimosPresupuestos />
      </Suspense>
    </>
  );
}

async function Tarjetas() {
  const r = await resumenPresupuestos();
  const tarjetas = [
    { titulo: "Presupuestos pendientes", valor: r.pendientes, detalle: "Esperando respuesta del cliente" },
    { titulo: "Presupuestos aceptados", valor: r.aceptados, detalle: `${moneda(r.montoAceptado)} en total` },
    { titulo: "Trabajos registrados", valor: r.trabajos, detalle: `${r.rechazados} presupuestos rechazados` },
    { titulo: "Clientes", valor: r.clientes, detalle: "Registrados en el sistema" },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {tarjetas.map((t) => (
        <Card key={t.titulo}>
          <CardHeader>
            <CardDescription>{t.titulo}</CardDescription>
            <CardTitle className="text-3xl tabular-nums">{t.valor}</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>{t.detalle}</CardDescription>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function TarjetasCargando() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className="h-32" />
      ))}
    </div>
  );
}

async function UltimosPresupuestos() {
  const presupuestos = (await listarPresupuestos()).slice(0, 6);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Últimos presupuestos</CardTitle>
        <CardDescription>Los presupuestos elaborados más recientemente.</CardDescription>
        <CardAction>
          <Button variant="outline" size="sm" asChild>
            <Link href="/presupuestos">Ver historial</Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {presupuestos.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>Todavía no hay presupuestos</EmptyTitle>
              <EmptyDescription>Registrá un trabajo y elaborá su primer presupuesto.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>N.º</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Trabajo</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Total</TableHead>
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
                  <TableCell>{p.trabajo.cliente.nombre}</TableCell>
                  <TableCell className="max-w-64 truncate">{p.trabajo.descripcion}</TableCell>
                  <TableCell>{fecha(p.fecha)}</TableCell>
                  <TableCell>
                    <EstadoBadge estado={p.estado} />
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{moneda(p.total)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
