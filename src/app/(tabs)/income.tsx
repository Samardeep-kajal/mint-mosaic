import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  Switch,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useThemeStore } from "../../store/themeStore";
import { useIncomeStore } from "../../store/incomeStore";
import { IncomeSource, IncomeFormData } from "../../types/income";
import { INCOME_SOURCES } from "../../constants/categories";
import { formatCurrency, formatDate } from "../../utils/dateHelpers";

export default function IncomeScreen() {
  const { theme } = useThemeStore();
  const { income, fetchIncome, addIncome, deleteIncome } = useIncomeStore();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [formData, setFormData] = useState<IncomeFormData>({
    amount: "",
    source: "salary",
    description: "",
    date: new Date(),
    isRecurring: false,
    recurringDay: undefined,
  });

  useEffect(() => {
    fetchIncome();
  }, []);

  const handleAddIncome = async () => {
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      return;
    }

    try {
      await addIncome(formData);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setIsModalVisible(false);
      setFormData({
        amount: "",
        source: "salary",
        description: "",
        date: new Date(),
        isRecurring: false,
        recurringDay: undefined,
      });
    } catch (error) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleDeleteIncome = async (id: string) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await deleteIncome(id);
  };

  const renderIncomeItem = ({ item }: any) => {
    const source = INCOME_SOURCES.find((src) => src.value === item.source);
    const sourceColor = theme.colors.income[item.source as IncomeSource];

    return (
      <View style={[styles.incomeItem, { backgroundColor: theme.colors.card }]}>
        <View style={styles.incomeLeft}>
          <View
            style={[styles.sourceIcon, { backgroundColor: sourceColor + "20" }]}
          >
            <Ionicons
              name={source?.icon as any}
              size={24}
              color={sourceColor}
            />
          </View>
          <View style={styles.incomeDetails}>
            <Text
              style={[styles.incomeDescription, { color: theme.colors.text }]}
            >
              {item.description || source?.label}
            </Text>
            <Text
              style={[styles.incomeDate, { color: theme.colors.textSecondary }]}
            >
              {formatDate(item.date)}
              {item.isRecurring && " • Recurring"}
            </Text>
          </View>
        </View>
        <View style={styles.incomeRight}>
          <Text style={[styles.incomeAmount, { color: theme.colors.success }]}>
            +{formatCurrency(item.amount)}
          </Text>
          <TouchableOpacity onPress={() => handleDeleteIncome(item.id)}>
            <Ionicons
              name="trash-outline"
              size={20}
              color={theme.colors.error}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const totalIncome = income.reduce((sum, inc) => sum + inc.amount, 0);

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
            Income
          </Text>
          <Text
            style={[
              styles.headerSubtitle,
              { color: theme.colors.textSecondary },
            ]}
          >
            Total: {formatCurrency(totalIncome)}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: theme.colors.success }]}
          onPress={() => setIsModalVisible(true)}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Income List */}
      <FlatList
        data={income.sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        )}
        renderItem={renderIncomeItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="cash-outline"
              size={64}
              color={theme.colors.textSecondary}
            />
            <Text
              style={[styles.emptyText, { color: theme.colors.textSecondary }]}
            >
              No income yet
            </Text>
          </View>
        }
      />

      {/* Add Income Modal */}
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
                Add Income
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
              placeholder="Amount"
              placeholderTextColor={theme.colors.textSecondary}
              keyboardType="numeric"
              value={formData.amount}
              onChangeText={(text) =>
                setFormData({ ...formData, amount: text })
              }
            />

            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.background,
                  color: theme.colors.text,
                },
              ]}
              placeholder="Description (optional)"
              placeholderTextColor={theme.colors.textSecondary}
              value={formData.description}
              onChangeText={(text) =>
                setFormData({ ...formData, description: text })
              }
            />

            <View style={styles.recurringContainer}>
              <Text style={[styles.label, { color: theme.colors.text }]}>
                Recurring Income
              </Text>
              <Switch
                value={formData.isRecurring}
                onValueChange={(value) =>
                  setFormData({ ...formData, isRecurring: value })
                }
                trackColor={{
                  false: theme.colors.border,
                  true: theme.colors.success,
                }}
                thumbColor="#FFFFFF"
              />
            </View>

            {formData.isRecurring && (
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.colors.background,
                    color: theme.colors.text,
                  },
                ]}
                placeholder="Day of month (1-31)"
                placeholderTextColor={theme.colors.textSecondary}
                keyboardType="numeric"
                value={formData.recurringDay?.toString() || ""}
                onChangeText={(text) =>
                  setFormData({
                    ...formData,
                    recurringDay: parseInt(text) || undefined,
                  })
                }
              />
            )}

            <Text style={[styles.label, { color: theme.colors.text }]}>
              Source
            </Text>
            <View style={styles.sourceGrid}>
              {INCOME_SOURCES.map((source) => {
                const isSelected = formData.source === source.value;
                const sourceColor =
                  theme.colors.income[source.value as IncomeSource];

                return (
                  <TouchableOpacity
                    key={source.value}
                    style={[
                      styles.sourceButton,
                      {
                        backgroundColor: isSelected
                          ? sourceColor + "20"
                          : theme.colors.background,
                        borderColor: isSelected
                          ? sourceColor
                          : theme.colors.border,
                      },
                    ]}
                    onPress={() =>
                      setFormData({ ...formData, source: source.value })
                    }
                  >
                    <Ionicons
                      name={source.icon as any}
                      size={24}
                      color={
                        isSelected ? sourceColor : theme.colors.textSecondary
                      }
                    />
                    <Text
                      style={[
                        styles.sourceLabel,
                        {
                          color: isSelected
                            ? sourceColor
                            : theme.colors.textSecondary,
                        },
                      ]}
                    >
                      {source.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={[
                styles.submitButton,
                { backgroundColor: theme.colors.success },
              ]}
              onPress={handleAddIncome}
            >
              <Text style={styles.submitButtonText}>Add Income</Text>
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
    alignItems: "center",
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
  incomeItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  incomeLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  sourceIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  incomeDetails: {
    flex: 1,
  },
  incomeDescription: {
    fontSize: 16,
    fontWeight: "600",
  },
  incomeDate: {
    fontSize: 12,
    marginTop: 4,
  },
  incomeRight: {
    alignItems: "flex-end",
    gap: 8,
  },
  incomeAmount: {
    fontSize: 16,
    fontWeight: "bold",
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
  recurringContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sourceGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  sourceButton: {
    width: "30%",
    aspectRatio: 1,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
    padding: 8,
  },
  sourceLabel: {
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
