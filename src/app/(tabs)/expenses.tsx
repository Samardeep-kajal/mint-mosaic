import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import BottomSheet from "@gorhom/bottom-sheet";
import * as Haptics from "expo-haptics";
import { useThemeStore } from "../../store/themeStore";
import { useExpenseStore } from "../../store/expenseStore";
import { ExpenseCategory, ExpenseFormData } from "../../types/expense";
import { EXPENSE_CATEGORIES } from "../../constants/categories";
import { formatCurrency, formatDate } from "../../utils/dateHelpers";

export default function ExpensesScreen() {
  const { theme } = useThemeStore();
  const { expenses, fetchExpenses, addExpense, deleteExpense } =
    useExpenseStore();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [formData, setFormData] = useState<ExpenseFormData>({
    amount: "",
    category: "food",
    description: "",
    date: new Date(),
  });

  useEffect(() => {
    fetchExpenses();
  }, []);

  const handleAddExpense = async () => {
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      return;
    }

    try {
      await addExpense(formData);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setIsModalVisible(false);
      setFormData({
        amount: "",
        category: "food",
        description: "",
        date: new Date(),
      });
    } catch (error) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await deleteExpense(id);
  };

  const renderExpenseItem = ({ item }: any) => {
    const category = EXPENSE_CATEGORIES.find(
      (cat) => cat.value === item.category
    );
    const categoryColor =
      theme.colors.expense[item.category as ExpenseCategory];

    return (
      <View
        style={[styles.expenseItem, { backgroundColor: theme.colors.card }]}
      >
        <View style={styles.expenseLeft}>
          <View
            style={[
              styles.categoryIcon,
              { backgroundColor: categoryColor + "20" },
            ]}
          >
            <Ionicons
              name={category?.icon as any}
              size={24}
              color={categoryColor}
            />
          </View>
          <View style={styles.expenseDetails}>
            <Text
              style={[styles.expenseDescription, { color: theme.colors.text }]}
            >
              {item.description || category?.label}
            </Text>
            <Text
              style={[
                styles.expenseDate,
                { color: theme.colors.textSecondary },
              ]}
            >
              {formatDate(item.date)}
            </Text>
          </View>
        </View>
        <View style={styles.expenseRight}>
          <Text style={[styles.expenseAmount, { color: theme.colors.error }]}>
            -{formatCurrency(item.amount)}
          </Text>
          <TouchableOpacity onPress={() => handleDeleteExpense(item.id)}>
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

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
            Expenses
          </Text>
          <Text
            style={[
              styles.headerSubtitle,
              { color: theme.colors.textSecondary },
            ]}
          >
            Total: {formatCurrency(totalExpenses)}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: theme.colors.primary }]}
          onPress={() => setIsModalVisible(true)}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Expense List */}
      <FlatList
        data={expenses.sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        )}
        renderItem={renderExpenseItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="wallet-outline"
              size={64}
              color={theme.colors.textSecondary}
            />
            <Text
              style={[styles.emptyText, { color: theme.colors.textSecondary }]}
            >
              No expenses yet
            </Text>
          </View>
        }
      />

      {/* Add Expense Modal */}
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
                Add Expense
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

            <Text style={[styles.label, { color: theme.colors.text }]}>
              Category
            </Text>
            <View style={styles.categoryGrid}>
              {EXPENSE_CATEGORIES.map((category) => {
                const isSelected = formData.category === category.value;
                const categoryColor =
                  theme.colors.expense[category.value as ExpenseCategory];

                return (
                  <TouchableOpacity
                    key={category.value}
                    style={[
                      styles.categoryButton,
                      {
                        backgroundColor: isSelected
                          ? categoryColor + "20"
                          : theme.colors.background,
                        borderColor: isSelected
                          ? categoryColor
                          : theme.colors.border,
                      },
                    ]}
                    onPress={() =>
                      setFormData({ ...formData, category: category.value })
                    }
                  >
                    <Ionicons
                      name={category.icon as any}
                      size={24}
                      color={
                        isSelected ? categoryColor : theme.colors.textSecondary
                      }
                    />
                    <Text
                      style={[
                        styles.categoryLabel,
                        {
                          color: isSelected
                            ? categoryColor
                            : theme.colors.textSecondary,
                        },
                      ]}
                    >
                      {category.label}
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
              onPress={handleAddExpense}
            >
              <Text style={styles.submitButtonText}>Add Expense</Text>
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
  expenseItem: {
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
  expenseLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  expenseDetails: {
    flex: 1,
  },
  expenseDescription: {
    fontSize: 16,
    fontWeight: "600",
  },
  expenseDate: {
    fontSize: 12,
    marginTop: 4,
  },
  expenseRight: {
    alignItems: "flex-end",
    gap: 8,
  },
  expenseAmount: {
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
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  categoryButton: {
    width: "30%",
    aspectRatio: 1,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
    padding: 8,
  },
  categoryLabel: {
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
