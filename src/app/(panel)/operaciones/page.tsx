import { Suspense } from "react";
import type { Metadata } from "next";
import { Encabezado } from "@/components/encabezado";
import { TablaCargando } from "@/components/tabla-cargando";
import { listarOperaciones } from "@/lib/datos/catalogos";
import { NuevaOperacion } from "./formulario-operacion";
import { TablaOperaciones } from "./tabla-operaciones";

export const metadata: Metadata = { title: "Operaciones" };

export default function OperacionesPage() {
  return (
    <>
      <Encabezado titulo="Operaciones" descripcion="Operaciones de mecanizado con su tarifa por hora.">
        <NuevaOperacion />
      </Encabezado>
      <Suspense fallback={<TablaCargando />}>
        <Listado />
      </Suspense>
    </>
  );
}

async function Listado() {
  const operaciones = await listarOperaciones();
  return <TablaOperaciones operaciones={operaciones} />;
}
