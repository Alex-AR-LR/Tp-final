import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DetallePresupuesto } from "@/components/detalle-presupuesto";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item";
import { obtenerPresupuesto } from "@/lib/datos/presupuestos";
import { fecha } from "@/lib/formato";
import { AccionesDetalle } from "./acciones-detalle";

export const metadata: Metadata = { title: "Presupuesto" };

export default function PresupuestoPage({ params }: PageProps<"/presupuestos/[id]">) {
  return (
    <Suspense fallback={<TablaCargando filas={10} />}>
      <Contenido params={params} />
    </Suspense>
  );
}

async function Contenido({ params }: Pick<PageProps<"/presupuestos/[id]">, "params">) {
  const { id } = await params;
  const p = await obtenerPresupuesto(Number(id));
  if (!p) notFound();

  return (
    <>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/presupuestos">Presupuestos</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href={`/trabajos/${p.trabajo.id}`}>Trabajo #{p.trabajo.id}</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Presupuesto #{p.id}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <Encabezado
        titulo={`Presupuesto #${p.id}`}
        descripcion={`Alternativa ${p.alternativa} del trabajo #${p.trabajo.id} · ${fecha(p.fecha)}`}
      >
        <AccionesDetalle id={p.id} estado={p.estado} trabajoId={p.trabajo.id} />
      </Encabezado>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Cliente</CardTitle>
          </CardHeader>
          <CardContent>
            <ItemGroup>
              <Item size="sm">
                <ItemContent>
                  <ItemTitle>{p.trabajo.cliente.nombre}</ItemTitle>
                  <ItemDescription>
                    {[p.trabajo.cliente.telefono, p.trabajo.cliente.email].filter(Boolean).join(" · ") ||
                      "Sin datos de contacto"}
                  </ItemDescription>
                </ItemContent>
              </Item>
            </ItemGroup>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Trabajo</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="whitespace-pre-line">{p.trabajo.descripcion}</p>
            <div>
              <EstadoBadge estado={p.estado} />
            </div>
          </CardContent>
        </Card>
      </div>

      <DetallePresupuesto p={p} />

      {p.observaciones && (
        <Card>
          <CardHeader>
            <CardTitle>Observaciones</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-line">{p.observaciones}</p>
          </CardContent>
        </Card>
      )}
    </>
  );
}
