import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TablaCargando } from "@/components/tabla-cargando";
import { listarMaquinas, listarMateriales, listarOperaciones } from "@/lib/datos/catalogos";
import { obtenerPresupuesto } from "@/lib/datos/presupuestos";
import { EditorPresupuesto } from "../../editor-presupuesto";
import { EncabezadoEditor } from "../../encabezado-editor";

export const metadata: Metadata = { title: "Editar presupuesto" };

export default function EditarPresupuestoPage({ params }: PageProps<"/presupuestos/[id]/editar">) {
  return (
    <Suspense fallback={<TablaCargando filas={10} />}>
      <Contenido params={params} />
    </Suspense>
  );
}

async function Contenido({ params }: Pick<PageProps<"/presupuestos/[id]/editar">, "params">) {
  const { id } = await params;
  const p = await obtenerPresupuesto(Number(id));
  if (!p) notFound();

  const [materiales, operaciones, maquinas] = await Promise.all([
    listarMateriales(),
    listarOperaciones(),
    listarMaquinas(),
  ]);

  return (
    <>
      <EncabezadoEditor titulo={`Editar presupuesto #${p.id} · Alternativa ${p.alternativa}`} trabajo={p.trabajo} />
      <EditorPresupuesto
        presupuestoId={p.id}
        valores={{
          trabajoId: p.trabajo.id,
          observaciones: p.observaciones,
          materiales: p.materiales.map(({ materialId, cantidad, precioUnitario }) => ({
            materialId,
            cantidad,
            precioUnitario,
          })),
          operaciones: p.operaciones.map(({ operacionId, tiempoEstimado, tarifaHoraAplicada, maquinas }) => ({
            operacionId,
            tiempoEstimado,
            tarifaHoraAplicada,
            maquinas: maquinas.map(({ maquinaId, tiempoUso }) => ({ maquinaId, tiempoUso })),
          })),
        }}
        catalogos={{ materiales, operaciones, maquinas }}
        urlCancelar={`/presupuestos/${p.id}`}
      />
    </>
  );
}
