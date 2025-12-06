import { Theme } from "../types/theme";

export const lightTheme: Theme = {
  colors: {
    primary: "#6366F1",
    secondary: "#EC4899",
    background: "#F8F9FA",
    surface: "#FFFFFF",
    card: "#FFFFFF",
    text: "#1F2937",
    textSecondary: "#6B7280",
    border: "#E5E7EB",
    error: "#EF4444",
    success: "#10B981",
    warning: "#F59E0B",
    info: "#3B82F6",

    expense: {
      food: "#EF4444",
      transport: "#F59E0B",
      utilities: "#3B82F6",
      entertainment: "#EC4899",
      healthcare: "#10B981",
      shopping: "#8B5CF6",
      education: "#06B6D4",
      other: "#6B7280",
    },

    income: {
      salary: "#10B981",
      freelance: "#3B82F6",
      business: "#8B5CF6",
      investment: "#F59E0B",
      other: "#6B7280",
    },

    investment: {
      sip: "#10B981",
      stock: "#3B82F6",
      mutual_fund: "#8B5CF6",
    },
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 24,
    xxl: 32,
  },
};

export const darkTheme: Theme = {
  colors: {
    primary: "#818CF8",
    secondary: "#F472B6",
    background: "#111827",
    surface: "#1F2937",
    card: "#1F2937",
    text: "#F9FAFB",
    textSecondary: "#9CA3AF",
    border: "#374151",
    error: "#F87171",
    success: "#34D399",
    warning: "#FBBF24",
    info: "#60A5FA",

    expense: {
      food: "#F87171",
      transport: "#FBBF24",
      utilities: "#60A5FA",
      entertainment: "#F472B6",
      healthcare: "#34D399",
      shopping: "#A78BFA",
      education: "#22D3EE",
      other: "#9CA3AF",
    },

    income: {
      salary: "#34D399",
      freelance: "#60A5FA",
      business: "#A78BFA",
      investment: "#FBBF24",
      other: "#9CA3AF",
    },

    investment: {
      sip: "#34D399",
      stock: "#60A5FA",
      mutual_fund: "#A78BFA",
    },
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 24,
    xxl: 32,
  },
};
