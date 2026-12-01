"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Buscador } from "@/components/buscador";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Estado } from "@/lib/validaciones";

type Conteos = Record<Estado | "TODOS", number>;

/** Filtros del historial: se guardan en la URL (?estado=…&q=…) para poder compartir o recargar. */
export function FiltrosHistorial({
  estado,
  busqueda,
  conteos,
}: {
  estado: Estado | "TODOS";
  busqueda: string;
  conteos: Conteos;
}) {
  const router = useRouter();
  const ruta = usePathname();
  const [texto, setTexto] = useState(busqueda);

  function navegar(nuevoEstado: string, q: string) {
    const params = new URLSearchParams();
    if (nuevoEstado !== "TODOS") params.set("estado", nuevoEstado);
    if (q.trim()) params.set("q", q.trim());
    const query = params.toString();
    router.replace(query ? `${ruta}?${query}` : ruta, { scroll: false });
  }

  // Búsqueda con pequeña demora para no consultar en cada tecla.
  useEffect(() => {
    if (texto === busqueda) return;
    const t = setTimeout(() => navegar(estado, texto), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texto]);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      {/* En pantallas angostas las pestañas se desplazan horizontalmente en lugar de desbordar la página. */}
      <Tabs value={estado} onValueChange={(v) => navegar(v, texto)} className="max-w-full overflow-x-auto">
        <TabsList>
          <TabsTrigger value="TODOS">Todos ({conteos.TODOS})</TabsTrigger>
          <TabsTrigger value="PENDIENTE">Pendientes ({conteos.PENDIENTE})</TabsTrigger>
          <TabsTrigger value="ACEPTADO">Aceptados ({conteos.ACEPTADO})</TabsTrigger>
          <TabsTrigger value="RECHAZADO">Rechazados ({conteos.RECHAZADO})</TabsTrigger>
        </TabsList>
      </Tabs>
      <Buscador valor={texto} onCambiar={setTexto} placeholder="Buscar por cliente o trabajo…" />
    </div>
  );
}
