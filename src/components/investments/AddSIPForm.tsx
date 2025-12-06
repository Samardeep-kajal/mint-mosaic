import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  Switch,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeStore } from "../../store/themeStore";
import { useInvestmentStore } from "../../store/investmentStore";

interface InstallmentEntry {
  id: string;
  date: Date;
  amount: number;
  nav: number;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AddSIPForm: React.FC<Props> = ({
  visible,
  onClose,
  onSuccess,
}) => {
  const { mode } = useThemeStore();
  const isDark = mode === "dark";

  // Basic SIP Details
  const [fundName, setFundName] = useState("");
  const [monthlyAmount, setMonthlyAmount] = useState("");
  const [installmentDay, setInstallmentDay] = useState("10");
  const [startDate, setStartDate] = useState(new Date());
  const [currentNAV, setCurrentNAV] = useState("");

  // Historical Data
  const [hasHistoricalData, setHasHistoricalData] = useState(false);
  const [installments, setInstallments] = useState<InstallmentEntry[]>([]);

  // For adding individual installments
  const [tempDate, setTempDate] = useState("");
  const [tempAmount, setTempAmount] = useState("");
  const [tempNAV, setTempNAV] = useState("");

  const addInstallment = () => {
    if (!tempDate || !tempAmount || !tempNAV) {
      alert("Please fill all installment fields");
      return;
    }

    const newInstallment: InstallmentEntry = {
      id: Date.now().toString(),
      date: new Date(tempDate),
      amount: parseFloat(tempAmount),
      nav: parseFloat(tempNAV),
    };

    setInstallments([...installments, newInstallment]);
    setTempDate("");
    setTempAmount("");
    setTempNAV("");
  };

  const removeInstallment = (id: string) => {
    setInstallments(installments.filter((i) => i.id !== id));
  };

  const calculateTotals = () => {
    let totalInvested = 0;
    let totalUnits = 0;

    installments.forEach((inst) => {
      totalInvested += inst.amount;
      totalUnits += inst.amount / inst.nav;
    });

    const avgNAV = totalUnits > 0 ? totalInvested / totalUnits : 0;
    const currentValue = totalUnits * parseFloat(currentNAV || "0");

    return { totalInvested, totalUnits, avgNAV, currentValue };
  };

  const handleSubmit = async () => {
    if (!fundName || !monthlyAmount || !currentNAV) {
      alert("Please fill all required fields");
      return;
    }

    if (hasHistoricalData && installments.length === 0) {
      alert("Please add at least one historical installment");
      return;
    }

    try {
      const store = useInvestmentStore.getState();

      if (hasHistoricalData) {
        // With historical data
        const { totalUnits } = calculateTotals();

        // Add investment
        await store.addInvestment({
          type: "sip",
          name: fundName,
          units: totalUnits.toString(),
          pricePerUnit: currentNAV,
          date: installments[0].date,
        });

        // Get the newly created investment
        const investments = store.investments;
        const newInvestment = investments[investments.length - 1];

        // Add all historical transactions
        for (const inst of installments) {
          const units = inst.amount / inst.nav;
          await store.addTransaction(
            newInvestment.id,
            "buy",
            units,
            inst.nav,
            inst.date
          );
        }
      } else {
        // Just first installment
        const firstInstallmentDate = new Date();
        firstInstallmentDate.setDate(parseInt(installmentDay));

        const amount = parseFloat(monthlyAmount);
        const nav = parseFloat(currentNAV);
        const units = amount / nav;

        await store.addInvestment({
          type: "sip",
          name: fundName,
          units: units.toString(),
          pricePerUnit: currentNAV,
          date: firstInstallmentDate,
        });
      }

      // Reset form
      resetForm();
      onSuccess();
      onClose();
    } catch (error) {
      alert("Failed to add SIP: " + error);
    }
  };

  const resetForm = () => {
    setFundName("");
    setMonthlyAmount("");
    setInstallmentDay("10");
    setCurrentNAV("");
    setHasHistoricalData(false);
    setInstallments([]);
    setTempDate("");
    setTempAmount("");
    setTempNAV("");
  };

  const totals = calculateTotals();

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View
          style={[
            styles.modal,
            { backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF" },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: isDark ? "#FFF" : "#000" }]}>
              Add SIP Investment
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons
                name="close"
                size={28}
                color={isDark ? "#FFF" : "#000"}
              />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Basic Details */}
            <View style={styles.section}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: isDark ? "#FFF" : "#000" },
                ]}
              >
                SIP Details
              </Text>

              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: isDark ? "#2A2A2A" : "#F5F5F5",
                    color: isDark ? "#FFF" : "#000",
                  },
                ]}
                placeholder="Fund Name (e.g., HDFC Balanced Advantage)"
                placeholderTextColor={isDark ? "#888" : "#666"}
                value={fundName}
                onChangeText={setFundName}
              />

              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: isDark ? "#2A2A2A" : "#F5F5F5",
                    color: isDark ? "#FFF" : "#000",
                  },
                ]}
                placeholder="Monthly SIP Amount (₹)"
                placeholderTextColor={isDark ? "#888" : "#666"}
                keyboardType="numeric"
                value={monthlyAmount}
                onChangeText={setMonthlyAmount}
              />

              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: isDark ? "#2A2A2A" : "#F5F5F5",
                    color: isDark ? "#FFF" : "#000",
                  },
                ]}
                placeholder="Installment Day of Month (e.g., 10)"
                placeholderTextColor={isDark ? "#888" : "#666"}
                keyboardType="numeric"
                value={installmentDay}
                onChangeText={setInstallmentDay}
              />

              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: isDark ? "#2A2A2A" : "#F5F5F5",
                    color: isDark ? "#FFF" : "#000",
                  },
                ]}
                placeholder="Current NAV (₹)"
                placeholderTextColor={isDark ? "#888" : "#666"}
                keyboardType="numeric"
                value={currentNAV}
                onChangeText={setCurrentNAV}
              />
            </View>

            {/* Historical Data Toggle */}
            <View style={styles.section}>
              <View style={styles.toggleRow}>
                <View style={styles.toggleText}>
                  <Text
                    style={[
                      styles.sectionTitle,
                      { color: isDark ? "#FFF" : "#000" },
                    ]}
                  >
                    Add Historical Installments
                  </Text>
                  <Text
                    style={[
                      styles.helperText,
                      { color: isDark ? "#888" : "#666" },
                    ]}
                  >
                    Add past months' SIP data for accurate tracking
                  </Text>
                </View>
                <Switch
                  value={hasHistoricalData}
                  onValueChange={setHasHistoricalData}
                />
              </View>
            </View>

            {/* Historical Installments Section */}
            {hasHistoricalData && (
              <View style={styles.section}>
                <Text
                  style={[
                    styles.sectionTitle,
                    { color: isDark ? "#FFF" : "#000" },
                  ]}
                >
                  Past Installments
                </Text>

                {/* Add Installment Form */}
                <View
                  style={[
                    styles.addInstallmentBox,
                    {
                      backgroundColor: isDark ? "#2A2A2A" : "#F8F9FA",
                      borderColor: isDark ? "#333" : "#E0E0E0",
                    },
                  ]}
                >
                  <TextInput
                    style={[
                      styles.smallInput,
                      {
                        backgroundColor: isDark ? "#1E1E1E" : "#FFF",
                        color: isDark ? "#FFF" : "#000",
                      },
                    ]}
                    placeholder="Date (YYYY-MM-DD)"
                    placeholderTextColor={isDark ? "#888" : "#666"}
                    value={tempDate}
                    onChangeText={setTempDate}
                  />
                  <TextInput
                    style={[
                      styles.smallInput,
                      {
                        backgroundColor: isDark ? "#1E1E1E" : "#FFF",
                        color: isDark ? "#FFF" : "#000",
                      },
                    ]}
                    placeholder="Amount (₹)"
                    placeholderTextColor={isDark ? "#888" : "#666"}
                    keyboardType="numeric"
                    value={tempAmount}
                    onChangeText={setTempAmount}
                  />
                  <TextInput
                    style={[
                      styles.smallInput,
                      {
                        backgroundColor: isDark ? "#1E1E1E" : "#FFF",
                        color: isDark ? "#FFF" : "#000",
                      },
                    ]}
                    placeholder="NAV (₹)"
                    placeholderTextColor={isDark ? "#888" : "#666"}
                    keyboardType="numeric"
                    value={tempNAV}
                    onChangeText={setTempNAV}
                  />
                  <TouchableOpacity
                    style={styles.addButton}
                    onPress={addInstallment}
                  >
                    <Ionicons name="add-circle" size={24} color="#007AFF" />
                  </TouchableOpacity>
                </View>

                {/* List of Added Installments */}
                {installments.length > 0 && (
                  <View style={styles.installmentsList}>
                    {installments.map((inst) => (
                      <View
                        key={inst.id}
                        style={[
                          styles.installmentItem,
                          {
                            backgroundColor: isDark ? "#1E1E1E" : "#FFF",
                            borderColor: isDark ? "#333" : "#E0E0E0",
                          },
                        ]}
                      >
                        <View style={styles.installmentDetails}>
                          <Text
                            style={[
                              styles.instDate,
                              { color: isDark ? "#FFF" : "#000" },
                            ]}
                          >
                            {inst.date.toLocaleDateString()}
                          </Text>
                          <Text
                            style={[
                              styles.instAmount,
                              { color: isDark ? "#888" : "#666" },
                            ]}
                          >
                            ₹{inst.amount} @ NAV ₹{inst.nav}
                          </Text>
                          <Text
                            style={[
                              styles.instUnits,
                              { color: isDark ? "#888" : "#666" },
                            ]}
                          >
                            Units: {(inst.amount / inst.nav).toFixed(2)}
                          </Text>
                        </View>
                        <TouchableOpacity
                          onPress={() => removeInstallment(inst.id)}
                        >
                          <Ionicons
                            name="trash-outline"
                            size={20}
                            color="#FF3B30"
                          />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}

                {/* Summary */}
                {installments.length > 0 && (
                  <View
                    style={[
                      styles.summary,
                      {
                        backgroundColor: isDark ? "#2A2A2A" : "#E8F4F8",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.summaryTitle,
                        { color: isDark ? "#FFF" : "#000" },
                      ]}
                    >
                      Summary
                    </Text>
                    <View style={styles.summaryRow}>
                      <Text
                        style={[
                          styles.summaryLabel,
                          { color: isDark ? "#888" : "#666" },
                        ]}
                      >
                        Total Installments:
                      </Text>
                      <Text
                        style={[
                          styles.summaryValue,
                          { color: isDark ? "#FFF" : "#000" },
                        ]}
                      >
                        {installments.length}
                      </Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text
                        style={[
                          styles.summaryLabel,
                          { color: isDark ? "#888" : "#666" },
                        ]}
                      >
                        Total Invested:
                      </Text>
                      <Text
                        style={[
                          styles.summaryValue,
                          { color: isDark ? "#FFF" : "#000" },
                        ]}
                      >
                        ₹{totals.totalInvested.toFixed(0)}
                      </Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text
                        style={[
                          styles.summaryLabel,
                          { color: isDark ? "#888" : "#666" },
                        ]}
                      >
                        Total Units:
                      </Text>
                      <Text
                        style={[
                          styles.summaryValue,
                          { color: isDark ? "#FFF" : "#000" },
                        ]}
                      >
                        {totals.totalUnits.toFixed(2)}
                      </Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text
                        style={[
                          styles.summaryLabel,
                          { color: isDark ? "#888" : "#666" },
                        ]}
                      >
                        Average NAV:
                      </Text>
                      <Text style={[styles.summaryValue, { color: "#007AFF" }]}>
                        ₹{totals.avgNAV.toFixed(2)}
                      </Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text
                        style={[
                          styles.summaryLabel,
                          { color: isDark ? "#888" : "#666" },
                        ]}
                      >
                        Current Value:
                      </Text>
                      <Text style={[styles.summaryValue, { color: "#34C759" }]}>
                        ₹{totals.currentValue.toFixed(0)}
                      </Text>
                    </View>
                  </View>
                )}
              </View>
            )}

            {/* Info Box */}
            <View
              style={[
                styles.infoBox,
                { backgroundColor: isDark ? "#2A2A2A" : "#FFF3CD" },
              ]}
            >
              <Ionicons name="information-circle" size={20} color="#FF9500" />
              <Text
                style={[
                  styles.infoText,
                  { color: isDark ? "#FFF" : "#856404" },
                ]}
              >
                {hasHistoricalData
                  ? "Add all your past SIP installments to calculate accurate average NAV and returns"
                  : "You can add historical data later by editing the investment"}
              </Text>
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={[
                styles.submitButton,
                (!fundName || !monthlyAmount || !currentNAV) &&
                  styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={!fundName || !monthlyAmount || !currentNAV}
            >
              <Text style={styles.submitText}>
                {hasHistoricalData ? "Add SIP with History" : "Add SIP"}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modal: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: "90%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  helperText: {
    fontSize: 13,
    marginTop: 4,
  },
  input: {
    padding: 16,
    borderRadius: 12,
    fontSize: 16,
    marginBottom: 12,
  },
  toggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  toggleText: {
    flex: 1,
    marginRight: 16,
  },
  addInstallmentBox: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  smallInput: {
    padding: 12,
    borderRadius: 8,
    fontSize: 14,
    marginBottom: 8,
  },
  addButton: {
    alignSelf: "flex-end",
    marginTop: 4,
  },
  installmentsList: {
    gap: 8,
  },
  installmentItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  installmentDetails: {
    flex: 1,
  },
  instDate: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  instAmount: {
    fontSize: 12,
    marginBottom: 2,
  },
  instUnits: {
    fontSize: 11,
  },
  summary: {
    padding: 16,
    borderRadius: 12,
    marginTop: 12,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: "700",
  },
  infoBox: {
    flexDirection: "row",
    padding: 12,
    borderRadius: 12,
    alignItems: "flex-start",
    gap: 8,
    marginBottom: 20,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
  submitButton: {
    backgroundColor: "#007AFF",
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 20,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
