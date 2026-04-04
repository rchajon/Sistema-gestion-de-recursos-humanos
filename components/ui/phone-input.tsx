"use client";
import PhoneInput from "react-phone-number-input";
import type { Value as PhoneValue, Country } from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { cn } from "@/lib/utils";

interface PhoneInputFieldProps {
  value: string | undefined;
  onChange: (value: string) => void;
  id?: string;
  className?: string;
  defaultCountry?: Country;
  disabled?: boolean;
}

export function PhoneInputField({
  value,
  onChange,
  id,
  className,
  defaultCountry = "GT",
  disabled,
}: PhoneInputFieldProps) {
  return (
    <div
      id={id}
      className={cn(
        // Imita el estilo del componente Input base
        "flex h-10 w-full rounded-md border border-input bg-transparent text-sm",
        "ring-offset-background transition-colors",
        "focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
        // Selector de país
        "[&_.PhoneInput]:flex [&_.PhoneInput]:w-full [&_.PhoneInput]:items-center",
        "[&_.PhoneInputCountrySelect]:h-full [&_.PhoneInputCountrySelect]:border-0 [&_.PhoneInputCountrySelect]:bg-transparent",
        "[&_.PhoneInputCountrySelect]:pl-3 [&_.PhoneInputCountrySelect]:pr-1 [&_.PhoneInputCountrySelect]:text-sm",
        "[&_.PhoneInputCountrySelect]:outline-none [&_.PhoneInputCountrySelect]:cursor-pointer",
        "[&_.PhoneInputCountrySelectArrow]:ml-1 [&_.PhoneInputCountrySelectArrow]:opacity-50",
        // Input del número
        "[&_.PhoneInputInput]:flex-1 [&_.PhoneInputInput]:h-full [&_.PhoneInputInput]:bg-transparent",
        "[&_.PhoneInputInput]:border-0 [&_.PhoneInputInput]:border-l [&_.PhoneInputInput]:border-input",
        "[&_.PhoneInputInput]:px-3 [&_.PhoneInputInput]:outline-none [&_.PhoneInputInput]:text-sm",
        "[&_.PhoneInputInput]:placeholder:text-muted-foreground",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      <PhoneInput
        value={(value || undefined) as PhoneValue | undefined}
        onChange={(val: PhoneValue | undefined) => onChange(val ?? "")}
        defaultCountry={defaultCountry}
        international
        countryCallingCodeEditable={false}
        disabled={disabled}
      />
    </div>
  );
}
