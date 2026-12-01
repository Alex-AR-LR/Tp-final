import { Suspense } from "react";
import type { Metadata } from "next";
import { Encabezado } from "@/components/encabezado";
import { TablaCargando } from "@/components/tabla-cargando";
import { listarClientes } from "@/lib/datos/catalogos";
import { NuevoCliente } from "./formulario-cliente";
import { TablaClientes } from "./tabla-clientes";

export const metadata: Metadata = { title: "Clientes" };

export default function ClientesPage() {
  return (
    <>
      <Encabezado titulo="Clientes" descripcion="Personas y empresas que solicitan trabajos al taller.">
        <NuevoCliente />
      </Encabezado>
      <Suspense fallback={<TablaCargando />}>
        <Listado />
      </Suspense>
    </>
  );
}

async function Listado() {
  const clientes = await listarClientes();
  return <TablaClientes clientes={clientes} />;
}
