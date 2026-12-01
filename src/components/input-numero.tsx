"use client";

import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";

type Props = Omit<React.ComponentProps<"input">, "value" | "onChange" | "type"> & {
  value: number;
  onChange: (valor: number) => void;
  /** Texto antes del número, por ej. "$". */
  prefijo?: string;
  /** Texto después del número, por ej. "h" o "m". */
  sufijo?: string;
};

/**
 * Campo numérico basado en InputGroup de shadcn.
 * Trabaja con `number` (vacío = NaN) para integrarse con react-hook-form y Zod.
 */
export function InputNumero({ value, onChange, prefijo, sufijo, step = "any", min = 0, ...props }: Props) {
  return (
    <InputGroup>
      {prefijo && (
        <InputGroupAddon>
          <InputGroupText>{prefijo}</InputGroupText>
        </InputGroupAddon>
      )}
      <InputGroupInput
        {...props}
        type="number"
        inputMode="decimal"
        step={step}
        min={min}
        value={Number.isNaN(value) ? "" : value}
        onChange={(e) => onChange(e.target.valueAsNumber)}
      />
      {sufijo && (
        <InputGroupAddon align="inline-end">
          <InputGroupText>{sufijo}</InputGroupText>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}
