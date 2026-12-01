import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TablaCargando } from "@/components/tabla-cargando";
import { listarMaquinas, listarMateriales, listarOperaciones } from "@/lib/datos/catalogos";
import { obtenerTrabajo } from "@/lib/datos/trabajos";
import { EditorPresupuesto } from "../editor-presupuesto";
import { EncabezadoEditor } from "../encabezado-editor";

export const metadata: Metadata = { title: "Nuevo presupuesto" };

export default function NuevoPresupuestoPage({ searchParams }: PageProps<"/presupuestos/nuevo">) {
  return (
    <Suspense fallback={<TablaCargando filas={10} />}>
      <Contenido searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenido({ searchParams }: Pick<PageProps<"/presupuestos/nuevo">, "searchParams">) {
  const { trabajo: trabajoParam } = await searchParams;
  const trabajo = await obtenerTrabajo(Number(trabajoParam));
  if (!trabajo) notFound();

  const [materiales, operaciones, maquinas] = await Promise.all([
    listarMateriales(),
    listarOperaciones(),
    listarMaquinas(),
  ]);

  return (
    <>
      <EncabezadoEditor
        titulo={`Nuevo presupuesto · Alternativa ${trabajo.presupuestos.length + 1}`}
        trabajo={trabajo}
      />
      <EditorPresupuesto
        presupuestoId={null}
        valores={{ trabajoId: trabajo.id, observaciones: "", materiales: [], operaciones: [] }}
        catalogos={{ materiales, operaciones, maquinas }}
        urlCancelar={`/trabajos/${trabajo.id}`}
      />
    </>
  );
}
