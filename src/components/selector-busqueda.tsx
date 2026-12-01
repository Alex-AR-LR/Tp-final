"use client";

import { useState } from "react";
import { ChevronsUpDownIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export type Opcion = { id: number; etiqueta: string; detalle?: string };

/**
 * Combobox con búsqueda (patrón Combobox de shadcn: Popover + Command).
 * Se usa para elegir cliente, material, operación o máquina.
 */
export function SelectorBusqueda({
  opciones,
  valor,
  onCambiar,
  placeholder = "Seleccionar…",
  textoVacio = "Sin resultados",
  invalido,
  id,
  "aria-label": etiqueta,
}: {
  opciones: Opcion[];
  valor: number | undefined;
  onCambiar: (id: number) => void;
  placeholder?: string;
  textoVacio?: string;
  invalido?: boolean;
  id?: string;
  /** Nombre accesible cuando no hay un <label> asociado (por ej. dentro de una tabla). */
  "aria-label"?: string;
}) {
  const [abierto, setAbierto] = useState(false);
  const seleccionada = opciones.find((o) => o.id === valor);

  return (
    <Popover open={abierto} onOpenChange={setAbierto}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          role="combobox"
          aria-expanded={abierto}
          aria-label={etiqueta}
          aria-invalid={invalido}
          className="w-full min-w-0 justify-between"
        >
          <span className="truncate">{seleccionada ? seleccionada.etiqueta : placeholder}</span>
          <ChevronsUpDownIcon data-icon="inline-end" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) min-w-64 p-0" align="start">
        <Command>
          <CommandInput placeholder="Buscar…" />
          <CommandList>
            <CommandEmpty>{textoVacio}</CommandEmpty>
            <CommandGroup>
              {opciones.map((o) => (
                <CommandItem
                  key={o.id}
                  value={`${o.etiqueta} ${o.detalle ?? ""} #${o.id}`}
                  onSelect={() => {
                    onCambiar(o.id);
                    setAbierto(false);
                  }}
                  data-checked={o.id === valor}
                >
                  <span className="truncate">{o.etiqueta}</span>
                  {o.detalle && <span className="text-muted-foreground">{o.detalle}</span>}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
