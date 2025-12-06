import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useThemeStore } from "../../store/themeStore";
import { useInvestmentStore } from "../../store/investmentStore";
import { InvestmentType, InvestmentFormData } from "../../types/investment";
import { INVESTMENT_TYPES } from "../../constants/categories";
import { formatCurrency, formatDate } from "../../utils/dateHelpers";

export default function InvestmentsScreen() {
  const { theme } = useThemeStore();
  const {
    investments,
    fetchInvestments,
    addInvestment,
    deleteInvestment,
    updateInvestmentPrice,
  } = useInvestmentStore();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [formData, setFormData] = useState<InvestmentFormData>({
    type: "sip",
    name: "",
    symbol: "",
    units: "",
    pricePerUnit: "",
    date: new Date(),
  });

  useEffect(() => {
    fetchInvestments();
  }, []);

  const handleAddInvestment = async () => {
    if (!formData.name || !formData.units || !formData.pricePerUnit) {
      return;
    }

    try {
      await addInvestment(formData);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setIsModalVisible(false);
      setFormData({
        type: "sip",
        name: "",
        symbol: "",
        units: "",
        pricePerUnit: "",
        date: new Date(),
      });
    } catch (error) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleDeleteInvestment = async (id: string) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await deleteInvestment(id);
  };

  const renderInvestmentItem = ({ item }: any) => {
    const type = INVESTMENT_TYPES.find((t) => t.value === item.type);
    const typeColor = theme.colors.investment[item.type as InvestmentType];
    const gain = item.currentValue - item.totalInvested;
    const gainPercentage = (gain / item.totalInvested) * 100;

    return (
      <View
        style={[styles.investmentItem, { backgroundColor: theme.colors.card }]}
      >
        <View style={styles.investmentHeader}>
          <View style={styles.investmentLeft}>
            <View
              style={[styles.typeIcon, { backgroundColor: typeColor + "20" }]}
            >
              <Ionicons name={type?.icon as any} size={24} color={typeColor} />
            </View>
            <View style={styles.investmentDetails}>
              <Text
                style={[styles.investmentName, { color: theme.colors.text }]}
              >
                {item.name}
              </Text>
              <Text
                style={[
                  styles.investmentType,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {type?.label} • {item.units} units
              </Text>
            </View>
          </View>
          <TouchableOpacity onPress={() => handleDeleteInvestment(item.id)}>
            <Ionicons
              name="trash-outline"
              size={20}
              color={theme.colors.error}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.investmentStats}>
          <View style={styles.statRow}>
            <Text
              style={[styles.statLabel, { color: theme.colors.textSecondary }]}
            >
              Invested
            </Text>
            <Text style={[styles.statValue, { color: theme.colors.text }]}>
              {formatCurrency(item.totalInvested)}
            </Text>
          </View>
          <View style={styles.statRow}>
            <Text
              style={[styles.statLabel, { color: theme.colors.textSecondary }]}
            >
              Current Value
            </Text>
            <Text style={[styles.statValue, { color: theme.colors.text }]}>
              {formatCurrency(item.currentValue)}
            </Text>
          </View>
          <View style={styles.statRow}>
            <Text
              style={[styles.statLabel, { color: theme.colors.textSecondary }]}
            >
              Gain/Loss
            </Text>
            <Text
              style={[
                styles.statValue,
                {
                  color: gain >= 0 ? theme.colors.success : theme.colors.error,
                },
              ]}
            >
              {formatCurrency(gain)} ({gainPercentage.toFixed(2)}%)
            </Text>
          </View>
          <View style={styles.statRow}>
            <Text
              style={[styles.statLabel, { color: theme.colors.textSecondary }]}
            >
              Avg Price
            </Text>
            <Text style={[styles.statValue, { color: theme.colors.text }]}>
              {formatCurrency(item.averagePrice)}
            </Text>
          </View>
          <View style={styles.statRow}>
            <Text
              style={[styles.statLabel, { color: theme.colors.textSecondary }]}
            >
              Current Price
            </Text>
            <Text style={[styles.statValue, { color: theme.colors.text }]}>
              {formatCurrency(item.currentPrice)}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const totalInvested = investments.reduce(
    (sum, inv) => sum + inv.totalInvested,
    0
  );
  const totalValue = investments.reduce(
    (sum, inv) => sum + inv.currentValue,
    0
  );
  const totalGain = totalValue - totalInvested;

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
            Investments
          </Text>
          <Text
            style={[
              styles.headerSubtitle,
              { color: theme.colors.textSecondary },
            ]}
          >
            Total Value: {formatCurrency(totalValue)}
          </Text>
          <Text
            style={[
              styles.headerGain,
              {
                color:
                  totalGain >= 0 ? theme.colors.success : theme.colors.error,
              },
            ]}
          >
            {totalGain >= 0 ? "+" : ""}
            {formatCurrency(totalGain)}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: theme.colors.primary }]}
          onPress={() => setIsModalVisible(true)}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Investment List */}
      <FlatList
        data={investments}
        renderItem={renderInvestmentItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="trending-up-outline"
              size={64}
              color={theme.colors.textSecondary}
            />
            <Text
              style={[styles.emptyText, { color: theme.colors.textSecondary }]}
            >
              No investments yet
            </Text>
          </View>
        }
      />

      {/* Add Investment Modal */}
      <Modal
        visible={isModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: theme.colors.card },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                Add Investment
              </Text>
              <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                <Ionicons name="close" size={24} color={theme.colors.text} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.background,
                  color: theme.colors.text,
                },
              ]}
              placeholder="Investment Name"
              placeholderTextColor={theme.colors.textSecondary}
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
            />

            {formData.type === "stock" && (
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.colors.background,
                    color: theme.colors.text,
                  },
                ]}
                placeholder="Symbol (optional)"
                placeholderTextColor={theme.colors.textSecondary}
                value={formData.symbol}
                onChangeText={(text) =>
                  setFormData({ ...formData, symbol: text })
                }
              />
            )}

            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.background,
                  color: theme.colors.text,
                },
              ]}
              placeholder="Units/Quantity"
              placeholderTextColor={theme.colors.textSecondary}
              keyboardType="numeric"
              value={formData.units}
              onChangeText={(text) => setFormData({ ...formData, units: text })}
            />

            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.background,
                  color: theme.colors.text,
                },
              ]}
              placeholder="Price per Unit"
              placeholderTextColor={theme.colors.textSecondary}
              keyboardType="numeric"
              value={formData.pricePerUnit}
              onChangeText={(text) =>
                setFormData({ ...formData, pricePerUnit: text })
              }
            />

            <Text style={[styles.label, { color: theme.colors.text }]}>
              Type
            </Text>
            <View style={styles.typeGrid}>
              {INVESTMENT_TYPES.map((type) => {
                const isSelected = formData.type === type.value;
                const typeColor =
                  theme.colors.investment[type.value as InvestmentType];

                return (
                  <TouchableOpacity
                    key={type.value}
                    style={[
                      styles.typeButton,
                      {
                        backgroundColor: isSelected
                          ? typeColor + "20"
                          : theme.colors.background,
                        borderColor: isSelected
                          ? typeColor
                          : theme.colors.border,
                      },
                    ]}
                    onPress={() =>
                      setFormData({ ...formData, type: type.value })
                    }
                  >
                    <Ionicons
                      name={type.icon as any}
                      size={24}
                      color={
                        isSelected ? typeColor : theme.colors.textSecondary
                      }
                    />
                    <Text
                      style={[
                        styles.typeLabel,
                        {
                          color: isSelected
                            ? typeColor
                            : theme.colors.textSecondary,
                        },
                      ]}
                    >
                      {type.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={[
                styles.submitButton,
                { backgroundColor: theme.colors.primary },
              ]}
              onPress={handleAddInvestment}
            >
              <Text style={styles.submitButtonText}>Add Investment</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: 16,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: "bold",
  },
  headerSubtitle: {
    fontSize: 16,
    marginTop: 4,
  },
  headerGain: {
    fontSize: 14,
    marginTop: 2,
    fontWeight: "600",
  },
  addButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  listContent: {
    padding: 16,
    paddingTop: 0,
  },
  investmentItem: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  investmentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  investmentLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  typeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  investmentDetails: {
    flex: 1,
  },
  investmentName: {
    fontSize: 18,
    fontWeight: "600",
  },
  investmentType: {
    fontSize: 12,
    marginTop: 4,
  },
  investmentStats: {
    gap: 8,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statLabel: {
    fontSize: 14,
  },
  statValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
  },
  input: {
    padding: 16,
    borderRadius: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  typeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  typeButton: {
    width: "30%",
    aspectRatio: 1,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
    padding: 8,
  },
  typeLabel: {
    fontSize: 10,
    marginTop: 4,
    textAlign: "center",
  },
  submitButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
