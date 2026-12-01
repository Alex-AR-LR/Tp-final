import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { XIcon } from "lucide-react";
import { Encabezado } from "@/components/encabezado";
import { TablaCargando } from "@/components/tabla-cargando";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { listarClientes } from "@/lib/datos/catalogos";
import { listarTrabajos } from "@/lib/datos/trabajos";
import { TablaTrabajos } from "./tabla-trabajos";
import { NuevoTrabajo } from "./formulario-trabajo";

export const metadata: Metadata = { title: "Trabajos" };

export default function TrabajosPage({ searchParams }: PageProps<"/trabajos">) {
  return (
    <Suspense
      fallback={
        <>
          <Encabezado titulo="Trabajos" descripcion="Trabajos solicitados por los clientes." />
          <TablaCargando />
        </>
      }
    >
      <Contenido searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenido({ searchParams }: Pick<PageProps<"/trabajos">, "searchParams">) {
  const { cliente } = await searchParams;
  const clienteId = Number(cliente) || undefined;

  const [trabajos, clientes] = await Promise.all([listarTrabajos(clienteId), listarClientes()]);
  const opciones = clientes.map((c) => ({ id: c.id, etiqueta: c.nombre, detalle: c.telefono ?? undefined }));
  const clienteFiltrado = clientes.find((c) => c.id === clienteId);

  return (
    <>
      <Encabezado titulo="Trabajos" descripcion="Trabajos solicitados por los clientes.">
        {clientes.length > 0 && <NuevoTrabajo clientes={opciones} clienteInicial={clienteId} />}
      </Encabezado>
      {clienteFiltrado && (
        <div className="flex items-center gap-2">
          <Badge variant="secondary">Cliente: {clienteFiltrado.nombre}</Badge>
          <Button variant="ghost" size="xs" asChild>
            <Link href="/trabajos">
              <XIcon /> Quitar filtro
            </Link>
          </Button>
        </div>
      )}
      <TablaTrabajos trabajos={trabajos} clientes={opciones} clienteFiltro={clienteId} />
    </>
  );
}
