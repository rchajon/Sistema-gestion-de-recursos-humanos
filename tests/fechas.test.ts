import { describe, expect, it } from "vitest";
import { aDate, aTexto, diasEntre, edad, esFecha, formatearFecha, formatearMomento, hoy, restarAnios, sumarDias } from "@/lib/fechas";

describe("fechas", () => {
  it("de noche en Guatemala sigue siendo el mismo día", () => {
    // 27 de diciembre a la 1:30 en UTC son las 19:30 del 26 en Guatemala
    expect(hoy(new Date("2026-12-27T01:30:00Z"))).toBe("2026-12-26");
    expect(formatearMomento("2026-12-27T01:30:00Z")).toBe("26/12/2026");
  });

  it("guardar y leer una fecha no la mueve de día", () => {
    expect(aTexto(aDate("1996-05-15"))).toBe("1996-05-15");
    expect(formatearFecha("1996-05-15")).toBe("15/05/1996");
    // Un registro anterior, guardado con hora a las 8 de la noche
    expect(aTexto("2026-04-04T02:00:00Z")).toBe("2026-04-03");
  });

  it("calcula la edad contando el día exacto del cumpleaños", () => {
    expect(edad("2000-06-15", "2026-06-14")).toBe(25);
    expect(edad("2000-06-15", "2026-06-15")).toBe(26);
  });

  it("no acepta días que no existen", () => {
    expect(esFecha("2026-02-28")).toBe(true);
    expect(esFecha("2026-02-30")).toBe(false);
    expect(esFecha("28/02/2026")).toBe(false);
  });

  it("suma, resta y compara cruzando meses y años bisiestos", () => {
    expect(sumarDias("2026-12-30", 3)).toBe("2027-01-02");
    expect(restarAnios("2024-02-29", 18)).toBe("2006-03-01");
    expect(diasEntre("2026-12-20", "2027-01-04")).toBe(15);
  });
});
