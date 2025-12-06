import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEYS = {
  EXPENSES: "@expenses",
  INCOME: "@income",
  INVESTMENTS: "@investments",
  THEME: "@theme",
} as const;

export const storage = {
  // Generic methods
  async getItem<T>(key: string): Promise<T | null> {
    try {
      const item = await AsyncStorage.getItem(key);
      if (!item) return null;
      
      const parsed = JSON.parse(item);
      
      // Fix for income data: ensure isRecurring is boolean
      if (key === STORAGE_KEYS.INCOME && Array.isArray(parsed)) {
        return parsed.map((income: any) => ({
          ...income,
          isRecurring: Boolean(income.isRecurring === true || income.isRecurring === "true"),
        })) as T;
      }
      
      return parsed;
    } catch (error) {
      console.error("Error getting item from storage:", error);
      return null;
    }
  },

  async setItem<T>(key: string, value: T): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("Error setting item in storage:", error);
    }
  },

  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error("Error removing item from storage:", error);
    }
  },

  async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error("Error clearing storage:", error);
    }
  },

  // Specific methods for our data
  expenses: {
    get: () => storage.getItem(STORAGE_KEYS.EXPENSES),
    set: (data: any) => storage.setItem(STORAGE_KEYS.EXPENSES, data),
  },

  income: {
    get: () => storage.getItem(STORAGE_KEYS.INCOME),
    set: (data: any) => storage.setItem(STORAGE_KEYS.INCOME, data),
  },

  investments: {
    get: () => storage.getItem(STORAGE_KEYS.INVESTMENTS),
    set: (data: any) => storage.setItem(STORAGE_KEYS.INVESTMENTS, data),
  },

  theme: {
    get: () => storage.getItem(STORAGE_KEYS.THEME),
    set: (data: any) => storage.setItem(STORAGE_KEYS.THEME, data),
  },
};
