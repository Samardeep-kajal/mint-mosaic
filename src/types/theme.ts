export type ThemeMode = "light" | "dark";

export interface Theme {
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    card: string;
    text: string;
    textSecondary: string;
    border: string;
    error: string;
    success: string;
    warning: string;
    info: string;

    // Category colors
    expense: {
      food: string;
      transport: string;
      utilities: string;
      entertainment: string;
      healthcare: string;
      shopping: string;
      education: string;
      other: string;
    };

    income: {
      salary: string;
      freelance: string;
      business: string;
      investment: string;
      other: string;
    };

    investment: {
      sip: string;
      stock: string;
      mutual_fund: string;
    };
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  borderRadius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    full: number;
  };
  fontSize: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
}
