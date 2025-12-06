import {
  format,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  subMonths,
  parseISO,
} from "date-fns";

export const formatDate = (
  date: Date | string,
  formatStr: string = "MMM dd, yyyy"
): string => {
  const dateObj = typeof date === "string" ? parseISO(date) : date;
  return format(dateObj, formatStr);
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

export const getCurrentMonth = (): { start: Date; end: Date } => {
  const now = new Date();
  return {
    start: startOfMonth(now),
    end: endOfMonth(now),
  };
};

export const getCurrentYear = (): { start: Date; end: Date } => {
  const now = new Date();
  return {
    start: startOfYear(now),
    end: endOfYear(now),
  };
};

export const getMonthRange = (
  monthsAgo: number = 0
): { start: Date; end: Date } => {
  const date = subMonths(new Date(), monthsAgo);
  return {
    start: startOfMonth(date),
    end: endOfMonth(date),
  };
};

export const isDateInRange = (
  date: string | Date,
  start: Date,
  end: Date
): boolean => {
  const dateObj = typeof date === "string" ? parseISO(date) : date;
  return dateObj >= start && dateObj <= end;
};

export const getMonthName = (date: Date | string): string => {
  const dateObj = typeof date === "string" ? parseISO(date) : date;
  return format(dateObj, "MMMM yyyy");
};

export const getShortMonthName = (date: Date | string): string => {
  const dateObj = typeof date === "string" ? parseISO(date) : date;
  return format(dateObj, "MMM");
};
