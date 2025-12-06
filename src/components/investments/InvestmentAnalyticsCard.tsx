import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeStore } from "../../store/themeStore";
import { InvestmentAnalytics } from "../../types/investment";
import { formatCurrency, formatPercentage } from "../../utils/calculations";

interface Props {
  analytics: InvestmentAnalytics;
  isSIP?: boolean;
}

export const InvestmentAnalyticsCard: React.FC<Props> = ({
  analytics,
  isSIP,
}) => {
  const { mode } = useThemeStore();
  const isDark = mode === "dark";

  const isProfit = analytics.absoluteReturn >= 0;

  return (
    <View
      style={[styles.card, { backgroundColor: isDark ? "#2A2A2A" : "#F8F9FA" }]}
    >
      <Text style={[styles.title, { color: isDark ? "#FFFFFF" : "#000000" }]}>
        Performance Analytics
      </Text>

      {/* Main Return Display */}
      <View style={styles.mainMetric}>
        <View style={styles.returnContainer}>
          <Ionicons
            name={isProfit ? "trending-up" : "trending-down"}
            size={32}
            color={isProfit ? "#34C759" : "#FF3B30"}
          />
          <View style={styles.returnText}>
            <Text
              style={[
                styles.returnAmount,
                { color: isProfit ? "#34C759" : "#FF3B30" },
              ]}
            >
              {formatCurrency(Math.abs(analytics.absoluteReturn))}
            </Text>
            <Text
              style={[
                styles.returnPercentage,
                { color: isProfit ? "#34C759" : "#FF3B30" },
              ]}
            >
              {formatPercentage(analytics.absoluteReturnPercentage)}
            </Text>
          </View>
        </View>
      </View>

      {/* Analytics Grid */}
      <View style={styles.analyticsGrid}>
        {/* XIRR */}
        <View style={styles.metricBox}>
          <Text
            style={[styles.metricLabel, { color: isDark ? "#888" : "#666" }]}
          >
            XIRR (Annualized)
          </Text>
          <Text
            style={[styles.metricValue, { color: isDark ? "#FFF" : "#000" }]}
          >
            {formatPercentage(analytics.xirr)}
          </Text>
        </View>

        {/* Duration */}
        <View style={styles.metricBox}>
          <Text
            style={[styles.metricLabel, { color: isDark ? "#888" : "#666" }]}
          >
            Duration
          </Text>
          <Text
            style={[styles.metricValue, { color: isDark ? "#FFF" : "#000" }]}
          >
            {analytics.durationMonths} months
          </Text>
        </View>

        {/* Average Price */}
        <View style={styles.metricBox}>
          <Text
            style={[styles.metricLabel, { color: isDark ? "#888" : "#666" }]}
          >
            Avg. Purchase
          </Text>
          <Text
            style={[styles.metricValue, { color: isDark ? "#FFF" : "#000" }]}
          >
            {formatCurrency(analytics.averagePurchasePrice)}
          </Text>
        </View>

        {/* Current Price */}
        <View style={styles.metricBox}>
          <Text
            style={[styles.metricLabel, { color: isDark ? "#888" : "#666" }]}
          >
            Current Price
          </Text>
          <Text
            style={[styles.metricValue, { color: isDark ? "#FFF" : "#000" }]}
          >
            {formatCurrency(analytics.currentPrice)}
          </Text>
        </View>

        {/* Total Units */}
        <View style={styles.metricBox}>
          <Text
            style={[styles.metricLabel, { color: isDark ? "#888" : "#666" }]}
          >
            Total Units
          </Text>
          <Text
            style={[styles.metricValue, { color: isDark ? "#FFF" : "#000" }]}
          >
            {analytics.totalUnits.toFixed(2)}
          </Text>
        </View>

        {/* Rupee Cost Averaging (SIP only) */}
        {isSIP && analytics.rupeeCostAveragingBenefit !== undefined && (
          <View style={styles.metricBox}>
            <Text
              style={[styles.metricLabel, { color: isDark ? "#888" : "#666" }]}
            >
              RCA Benefit
            </Text>
            <Text
              style={[
                styles.metricValue,
                {
                  color:
                    analytics.rupeeCostAveragingBenefit >= 0
                      ? "#34C759"
                      : "#FF3B30",
                },
              ]}
            >
              {formatCurrency(Math.abs(analytics.rupeeCostAveragingBenefit))}
            </Text>
          </View>
        )}
      </View>

      {/* Info Box for XIRR */}
      <View
        style={[
          styles.infoBox,
          { backgroundColor: isDark ? "#1E1E1E" : "#E8F4F8" },
        ]}
      >
        <Ionicons
          name="information-circle"
          size={16}
          color={isDark ? "#007AFF" : "#007AFF"}
          style={styles.infoIcon}
        />
        <Text style={[styles.infoText, { color: isDark ? "#AAA" : "#555" }]}>
          XIRR shows your actual annualized return considering the timing of all
          investments
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
  },
  mainMetric: {
    alignItems: "center",
    marginBottom: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(128, 128, 128, 0.2)",
  },
  returnContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  returnText: {
    alignItems: "flex-start",
  },
  returnAmount: {
    fontSize: 28,
    fontWeight: "800",
  },
  returnPercentage: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 4,
  },
  analyticsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 16,
  },
  metricBox: {
    flex: 1,
    minWidth: "45%",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(128, 128, 128, 0.2)",
  },
  metricLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: "700",
  },
  infoBox: {
    flexDirection: "row",
    padding: 12,
    borderRadius: 8,
    alignItems: "flex-start",
  },
  infoIcon: {
    marginRight: 8,
    marginTop: 2,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
  },
});
