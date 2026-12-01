import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FilePlusIcon, FileTextIcon } from "lucide-react";
import { AccionesPresupuesto } from "@/components/acciones-presupuesto";
import { Encabezado } from "@/components/encabezado";
import { EstadoBadge } from "@/components/estado-badge";
import { TablaCargando } from "@/components/tabla-cargando";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listarClientes } from "@/lib/datos/catalogos";
import { obtenerTrabajo } from "@/lib/datos/trabajos";
import { fecha, moneda } from "@/lib/formato";
import { AccionesTrabajo } from "./acciones-trabajo";

export const metadata: Metadata = { title: "Detalle del trabajo" };

export default function TrabajoPage({ params }: PageProps<"/trabajos/[id]">) {
  return (
    <Suspense fallback={<TablaCargando filas={8} />}>
      <Contenido params={params} />
    </Suspense>
  );
}

async function Contenido({ params }: Pick<PageProps<"/trabajos/[id]">, "params">) {
  const { id } = await params;
  const [trabajo, clientes] = await Promise.all([obtenerTrabajo(Number(id)), listarClientes()]);
  if (!trabajo) notFound();

  const opciones = clientes.map((c) => ({ id: c.id, etiqueta: c.nombre, detalle: c.telefono ?? undefined }));
  const nuevoPresupuesto = `/presupuestos/nuevo?trabajo=${trabajo.id}`;

  return (
    <>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/trabajos">Trabajos</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Trabajo #{trabajo.id}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <Encabezado titulo={`Trabajo #${trabajo.id}`} descripcion={`Registrado el ${fecha(trabajo.fechaRegistro)}`}>
        <AccionesTrabajo
          trabajo={{ id: trabajo.id, clienteId: trabajo.clienteId, descripcion: trabajo.descripcion }}
          clientes={opciones}
          cantidadPresupuestos={trabajo.presupuestos.length}
        />
        <Button asChild>
          <Link href={nuevoPresupuesto}>
            <FilePlusIcon /> Nuevo presupuesto
          </Link>
        </Button>
      </Encabezado>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Descripción</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-line">{trabajo.descripcion}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Cliente</CardTitle>
          </CardHeader>
          <CardContent>
            <ItemGroup>
              <Item size="sm">
                <ItemContent>
                  <ItemTitle>{trabajo.cliente.nombre}</ItemTitle>
                  <ItemDescription>
                    {[trabajo.cliente.telefono, trabajo.cliente.email].filter(Boolean).join(" · ") ||
                      "Sin datos de contacto"}
                  </ItemDescription>
                </ItemContent>
              </Item>
            </ItemGroup>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Presupuestos</CardTitle>
          <CardDescription>
            Cada presupuesto es una alternativa para este trabajo (distintos materiales, procedimientos o recursos).
          </CardDescription>
          {trabajo.presupuestos.length > 0 && (
            <CardAction>
              <Button variant="outline" size="sm" asChild>
                <Link href={nuevoPresupuesto}>
                  <FilePlusIcon /> Agregar alternativa
                </Link>
              </Button>
            </CardAction>
          )}
        </CardHeader>
        <CardContent>
          {trabajo.presupuestos.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <FileTextIcon />
                </EmptyMedia>
                <EmptyTitle>Sin presupuestos</EmptyTitle>
                <EmptyDescription>Elaborá el primer presupuesto para este trabajo.</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button asChild>
                  <Link href={nuevoPresupuesto}>
                    <FilePlusIcon /> Nuevo presupuesto
                  </Link>
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Alternativa</TableHead>
                  <TableHead>N.º</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Detalle</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {trabajo.presupuestos.map((p, i) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">Alternativa {i + 1}</TableCell>
                    <TableCell>
                      <Button variant="link" asChild>
                        <Link href={`/presupuestos/${p.id}`}>#{p.id}</Link>
                      </Button>
                    </TableCell>
                    <TableCell>{fecha(p.fecha)}</TableCell>
                    <TableCell>
                      {p.cantidadMateriales} materiales · {p.cantidadOperaciones} operaciones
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
          )}
        </CardContent>
      </Card>
    </>
  );
}
