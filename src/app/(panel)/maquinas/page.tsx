import { Suspense } from "react";
import type { Metadata } from "next";
import { Encabezado } from "@/components/encabezado";
import { TablaCargando } from "@/components/tabla-cargando";
import { listarMaquinas } from "@/lib/datos/catalogos";
import { NuevaMaquina } from "./formulario-maquina";
import { TablaMaquinas } from "./tabla-maquinas";

export const metadata: Metadata = { title: "Máquinas" };

export default function MaquinasPage() {
  return (
    <>
      <Encabezado titulo="Máquinas" descripcion="Máquinas del taller que se asignan a las operaciones de cada presupuesto.">
        <NuevaMaquina />
      </Encabezado>
      <Suspense fallback={<TablaCargando />}>
        <Listado />
      </Suspense>
    </>
  );
}

async function Listado() {
  const maquinas = await listarMaquinas();
  return <TablaMaquinas maquinas={maquinas} />;
}
