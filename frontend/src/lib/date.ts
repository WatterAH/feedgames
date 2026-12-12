import { format, intervalToDuration } from "date-fns";
import { es } from "date-fns/locale";

export const getExpirationDate = () => {
  const currentDate = new Date();
  const expirationDate = new Date(
    currentDate.getTime() + 30 * 24 * 60 * 60 * 1000,
  );
  return expirationDate;
};

export const interval = (
  startDate: string,
  mode: "short" | "large" = "large",
) => {
  const start = new Date(startDate);
  const end = new Date();

  const interval = intervalToDuration({ start, end });

  if (interval.months && interval.months > 0 && mode === "short") {
    return format(start, "dd/MM/yyyy");
  }

  if (interval.years && interval.years > 0) {
    return `hace ${interval.years} ${interval.years === 1 ? "año" : "años"}`;
  }

  if (interval.months && interval.months > 0) {
    return `hace ${interval.months} ${interval.months === 1 ? "mes" : "meses"}`;
  }

  if (interval.days && interval.days >= 7) {
    const weeks = Math.floor(interval.days / 7);
    return `hace ${weeks} ${weeks === 1 ? "semana" : "semanas"}`;
  }

  if (interval.days && interval.days > 0) {
    return `hace ${interval.days} ${interval.days === 1 ? "día" : "días"}`;
  }

  if (interval.hours && interval.hours > 0) {
    return `hace ${interval.hours} ${interval.hours === 1 ? "hora" : "horas"}`;
  }

  if (interval.minutes && interval.minutes > 0) {
    return `hace ${interval.minutes} ${interval.minutes === 1 ? "minuto" : "minutos"}`;
  }

  return "hace unos segundos";
};

export const timeLeft = (endDate: string) => {
  const minutes = Math.ceil((Date.parse(endDate) - Date.now()) / 60000);
  if (minutes <= 0) return "Terminó";
  if (minutes === 1) return "Queda 1 minuto";
  if (minutes < 60) return `Quedan ${minutes} minutos`;

  const hours = Math.ceil(minutes / 60);
  if (hours === 1) return "Queda 1 hora";
  if (hours <= 24) return `Quedan ${hours} horas`;

  const days = Math.round(hours / 24);
  return days === 1 ? "Queda 1 día" : `Quedan ${days} días`;
};

export const clock = (totalSeconds: number) => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};

export const joined = (date: string) => {
  return format(new Date(date), "MMMM 'de' yyyy", { locale: es });
};
