import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HammerIcon } from "lucide-react";
import { DetallePresupuesto } from "@/components/detalle-presupuesto";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { obtenerPresupuesto } from "@/lib/datos/presupuestos";
import { fecha } from "@/lib/formato";
import { BotonImprimir } from "./boton-imprimir";

export const metadata: Metadata = { title: "Imprimir presupuesto" };

/**
 * Vista para imprimir o guardar como PDF el presupuesto y enviárselo al cliente.
 * No muestra la barra lateral ni información interna del taller (máquinas).
 */
export default function ImprimirPage({ params }: PageProps<"/imprimir/[id]">) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <Contenido params={params} />
      </Suspense>
    </div>
  );
}

async function Contenido({ params }: Pick<PageProps<"/imprimir/[id]">, "params">) {
  const { id } = await params;
  const p = await obtenerPresupuesto(Number(id));
  if (!p) notFound();

  return (
    <>
      <div className="flex justify-end print:hidden">
        <BotonImprimir />
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <HammerIcon />
            <CardTitle>Taller de Tornería · Presupuesto N.º {p.id}</CardTitle>
          </div>
          <CardDescription>Fecha: {fecha(p.fecha)}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <CardDescription>Cliente</CardDescription>
            <p className="font-medium">{p.trabajo.cliente.nombre}</p>
            <CardDescription>
              {[p.trabajo.cliente.telefono, p.trabajo.cliente.email].filter(Boolean).join(" · ")}
            </CardDescription>
          </div>
          <div className="flex flex-col gap-1">
            <CardDescription>Trabajo</CardDescription>
            <p className="whitespace-pre-line">{p.trabajo.descripcion}</p>
          </div>
        </CardContent>
      </Card>

      <DetallePresupuesto p={p} interno={false} />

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
