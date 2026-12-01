"use client";

import { SearchIcon } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";

/** Campo de búsqueda para filtrar listados. */
export function Buscador({
  valor,
  onCambiar,
  placeholder = "Buscar…",
}: {
  valor: string;
  onCambiar: (valor: string) => void;
  placeholder?: string;
}) {
  return (
    <InputGroup className="max-w-sm">
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        placeholder={placeholder}
        value={valor}
        onChange={(e) => onCambiar(e.target.value)}
      />
    </InputGroup>
  );
}

/** Normaliza texto para comparar sin mayúsculas ni acentos. */
export function normalizar(texto: string) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}
