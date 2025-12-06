import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LineChart, PieChart } from "react-native-chart-kit";
import { useThemeStore } from "../../store/themeStore";
import { useExpenseStore } from "../../store/expenseStore";
import { useIncomeStore } from "../../store/incomeStore";
import { useInvestmentStore } from "../../store/investmentStore";
import {
  calculateMonthlyExpenses,
  calculateMonthlyIncome,
  calculateInvestmentSummary,
  calculateNetWorth,
  calculateSavingsRate,
} from "../../utils/calculations";
import {
  getCurrentMonth,
  formatCurrency,
  getMonthRange,
} from "../../utils/dateHelpers";

const screenWidth = Dimensions.get("window").width;

export default function DashboardScreen() {
  const { theme, toggleTheme, mode } = useThemeStore();
  const { expenses, fetchExpenses } = useExpenseStore();
  const { income, fetchIncome } = useIncomeStore();
  const { investments, fetchInvestments } = useInvestmentStore();
  const [viewMode, setViewMode] = useState<"monthly" | "annual">("monthly");

  useEffect(() => {
    fetchExpenses();
    fetchIncome();
    fetchInvestments();
  }, []);

  const currentMonth = getCurrentMonth();
  const monthlyExpenses = calculateMonthlyExpenses(
    expenses,
    currentMonth.start,
    currentMonth.end
  );
  const monthlyIncome = calculateMonthlyIncome(
    income,
    currentMonth.start,
    currentMonth.end
  );
  const investmentSummary = calculateInvestmentSummary(investments);

  const netWorth = calculateNetWorth(
    monthlyIncome.total,
    monthlyExpenses.total,
    investmentSummary.currentValue
  );
  const savingsRate = calculateSavingsRate(
    monthlyIncome.total,
    monthlyExpenses.total
  );

  // Prepare expense pie chart data
  const expensePieData = Object.entries(monthlyExpenses.byCategory || {})
    .filter(([_, value]) => value > 0)
    .map(([key, value], index) => ({
      name: key,
      population: value,
      color: theme.colors.expense[key as keyof typeof theme.colors.expense],
      legendFontColor: theme.colors.text,
      legendFontSize: 12,
    }));

  // Prepare income vs expense line chart data (last 6 months)
  const last6MonthsData = Array.from({ length: 6 }, (_, i) => {
    const range = getMonthRange(5 - i);
    const exp = calculateMonthlyExpenses(expenses, range.start, range.end);
    const inc = calculateMonthlyIncome(income, range.start, range.end);
    return { expenses: exp.total, income: inc.total, month: range.start };
  });

  const lineChartData = {
    labels: last6MonthsData.map((d) => {
      const month = new Date(d.month).toLocaleDateString("en-US", {
        month: "short",
      });
      return month;
    }),
    datasets: [
      {
        data: last6MonthsData.map((d) => d.income),
        color: () => theme.colors.success,
        strokeWidth: 2,
      },
      {
        data: last6MonthsData.map((d) => d.expenses),
        color: () => theme.colors.error,
        strokeWidth: 2,
      },
    ],
    legend: ["Income", "Expenses"],
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.contentContainer}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          Dashboard
        </Text>
        <TouchableOpacity onPress={toggleTheme} style={styles.themeButton}>
          <Ionicons
            name={mode === "light" ? "moon" : "sunny"}
            size={24}
            color={theme.colors.text}
          />
        </TouchableOpacity>
      </View>

      {/* Summary Cards */}
      <View style={styles.summaryContainer}>
        <View
          style={[styles.summaryCard, { backgroundColor: theme.colors.card }]}
        >
          <Ionicons name="wallet" size={32} color={theme.colors.success} />
          <Text
            style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}
          >
            Net Worth
          </Text>
          <Text style={[styles.summaryValue, { color: theme.colors.text }]}>
            {formatCurrency(netWorth)}
          </Text>
        </View>

        <View
          style={[styles.summaryCard, { backgroundColor: theme.colors.card }]}
        >
          <Ionicons name="trending-up" size={32} color={theme.colors.info} />
          <Text
            style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}
          >
            Savings Rate
          </Text>
          <Text style={[styles.summaryValue, { color: theme.colors.text }]}>
            {savingsRate.toFixed(1)}%
          </Text>
        </View>
      </View>

      {/* Monthly Stats */}
      <View style={[styles.card, { backgroundColor: theme.colors.card }]}>
        <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
          This Month
        </Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text
              style={[styles.statLabel, { color: theme.colors.textSecondary }]}
            >
              Income
            </Text>
            <Text style={[styles.statValue, { color: theme.colors.success }]}>
              {formatCurrency(monthlyIncome.total)}
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text
              style={[styles.statLabel, { color: theme.colors.textSecondary }]}
            >
              Expenses
            </Text>
            <Text style={[styles.statValue, { color: theme.colors.error }]}>
              {formatCurrency(monthlyExpenses.total)}
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text
              style={[styles.statLabel, { color: theme.colors.textSecondary }]}
            >
              Investments
            </Text>
            <Text style={[styles.statValue, { color: theme.colors.primary }]}>
              {formatCurrency(investmentSummary.currentValue)}
            </Text>
          </View>
        </View>
      </View>

      {/* Income vs Expenses Chart */}
      <View style={[styles.card, { backgroundColor: theme.colors.card }]}>
        <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
          Income vs Expenses (6 Months)
        </Text>
        <LineChart
          data={lineChartData}
          width={screenWidth - 48}
          height={220}
          chartConfig={{
            backgroundColor: theme.colors.card,
            backgroundGradientFrom: theme.colors.card,
            backgroundGradientTo: theme.colors.card,
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(99, 102, 241, ${opacity})`,
            labelColor: () => theme.colors.text,
            style: {
              borderRadius: theme.borderRadius.md,
            },
            propsForDots: {
              r: "4",
              strokeWidth: "2",
            },
          }}
          bezier
          style={styles.chart}
        />
      </View>

      {/* Expense Breakdown */}
      {expensePieData.length > 0 && (
        <View style={[styles.card, { backgroundColor: theme.colors.card }]}>
          <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
            Expense Breakdown
          </Text>
          <PieChart
            data={expensePieData}
            width={screenWidth - 48}
            height={220}
            chartConfig={{
              color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            }}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            absolute
          />
        </View>
      )}

      {/* Investment Summary */}
      {investments.length > 0 && (
        <View style={[styles.card, { backgroundColor: theme.colors.card }]}>
          <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
            Investment Summary
          </Text>
          <View style={styles.investmentStats}>
            <View style={styles.investmentRow}>
              <Text
                style={[
                  styles.investmentLabel,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Total Invested
              </Text>
              <Text
                style={[styles.investmentValue, { color: theme.colors.text }]}
              >
                {formatCurrency(investmentSummary.totalInvested)}
              </Text>
            </View>
            <View style={styles.investmentRow}>
              <Text
                style={[
                  styles.investmentLabel,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Current Value
              </Text>
              <Text
                style={[styles.investmentValue, { color: theme.colors.text }]}
              >
                {formatCurrency(investmentSummary.currentValue)}
              </Text>
            </View>
            <View style={styles.investmentRow}>
              <Text
                style={[
                  styles.investmentLabel,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Total Gain
              </Text>
              <Text
                style={[
                  styles.investmentValue,
                  {
                    color:
                      investmentSummary.totalGain >= 0
                        ? theme.colors.success
                        : theme.colors.error,
                  },
                ]}
              >
                {formatCurrency(investmentSummary.totalGain)} (
                {investmentSummary.totalGainPercentage.toFixed(2)}%)
              </Text>
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: "bold",
  },
  themeButton: {
    padding: 8,
  },
  summaryContainer: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryLabel: {
    fontSize: 12,
    marginTop: 8,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 4,
  },
  card: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: {
    alignItems: "center",
  },
  statLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "bold",
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  investmentStats: {
    gap: 12,
  },
  investmentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  investmentLabel: {
    fontSize: 14,
  },
  investmentValue: {
    fontSize: 16,
    fontWeight: "600",
  },
});
