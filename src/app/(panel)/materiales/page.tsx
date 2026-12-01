import { Suspense } from "react";
import type { Metadata } from "next";
import { Encabezado } from "@/components/encabezado";
import { TablaCargando } from "@/components/tabla-cargando";
import { listarMateriales } from "@/lib/datos/catalogos";
import { NuevoMaterial } from "./formulario-material";
import { TablaMateriales } from "./tabla-materiales";

export const metadata: Metadata = { title: "Materiales" };

export default function MaterialesPage() {
  return (
    <>
      <Encabezado
        titulo="Materiales"
        descripcion="Catálogo de materiales con su precio de referencia. El precio se puede ajustar en cada presupuesto."
      >
        <NuevoMaterial />
      </Encabezado>
      <Suspense fallback={<TablaCargando />}>
        <Listado />
      </Suspense>
    </>
  );
}

async function Listado() {
  const materiales = await listarMateriales();
  return <TablaMateriales materiales={materiales} />;
}
