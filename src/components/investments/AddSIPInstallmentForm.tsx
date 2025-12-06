import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeStore } from "../../store/themeStore";
import { useInvestmentStore } from "../../store/investmentStore";

interface Props {
  visible: boolean;
  investmentId: string;
  investmentName: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const AddSIPInstallmentForm: React.FC<Props> = ({
  visible,
  investmentId,
  investmentName,
  onClose,
  onSuccess,
}) => {
  const { mode } = useThemeStore();
  const isDark = mode === "dark";

  const [amount, setAmount] = useState("");
  const [nav, setNAV] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  const handleSubmit = async () => {
    if (!amount || !nav) {
      alert("Please fill all fields");
      return;
    }

    try {
      const store = useInvestmentStore.getState();
      const installmentAmount = parseFloat(amount);
      const navValue = parseFloat(nav);
      const units = installmentAmount / navValue;

      await store.addTransaction(
        investmentId,
        "buy",
        units,
        navValue,
        new Date(date)
      );

      // Reset form
      setAmount("");
      setNAV("");
      setDate(new Date().toISOString().split("T")[0]);

      onSuccess();
      onClose();
    } catch (error) {
      alert("Failed to add installment: " + error);
    }
  };

  const calculateUnits = () => {
    if (amount && nav) {
      const amountNum = parseFloat(amount);
      const navNum = parseFloat(nav);
      return (amountNum / navNum).toFixed(4);
    }
    return "0";
  };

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
            <View style={styles.headerText}>
              <Text style={[styles.title, { color: isDark ? "#FFF" : "#000" }]}>
                Add SIP Installment
              </Text>
              <Text
                style={[styles.subtitle, { color: isDark ? "#888" : "#666" }]}
              >
                {investmentName}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <Ionicons
                name="close"
                size={28}
                color={isDark ? "#FFF" : "#000"}
              />
            </TouchableOpacity>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <Text style={[styles.label, { color: isDark ? "#FFF" : "#000" }]}>
              Date
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: isDark ? "#2A2A2A" : "#F5F5F5",
                  color: isDark ? "#FFF" : "#000",
                },
              ]}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={isDark ? "#888" : "#666"}
              value={date}
              onChangeText={setDate}
            />

            <Text style={[styles.label, { color: isDark ? "#FFF" : "#000" }]}>
              Amount Invested (₹)
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: isDark ? "#2A2A2A" : "#F5F5F5",
                  color: isDark ? "#FFF" : "#000",
                },
              ]}
              placeholder="e.g., 2500"
              placeholderTextColor={isDark ? "#888" : "#666"}
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
            />

            <Text style={[styles.label, { color: isDark ? "#FFF" : "#000" }]}>
              NAV on Purchase Date (₹)
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: isDark ? "#2A2A2A" : "#F5F5F5",
                  color: isDark ? "#FFF" : "#000",
                },
              ]}
              placeholder="e.g., 42.50"
              placeholderTextColor={isDark ? "#888" : "#666"}
              keyboardType="numeric"
              value={nav}
              onChangeText={setNAV}
            />

            {/* Units Preview */}
            {amount && nav && (
              <View
                style={[
                  styles.preview,
                  { backgroundColor: isDark ? "#2A2A2A" : "#E8F4F8" },
                ]}
              >
                <Ionicons name="calculator" size={20} color="#007AFF" />
                <View style={styles.previewText}>
                  <Text
                    style={[
                      styles.previewLabel,
                      { color: isDark ? "#888" : "#666" },
                    ]}
                  >
                    Units to be added
                  </Text>
                  <Text
                    style={[
                      styles.previewValue,
                      { color: isDark ? "#FFF" : "#000" },
                    ]}
                  >
                    {calculateUnits()} units
                  </Text>
                </View>
              </View>
            )}

            {/* Info */}
            <View
              style={[
                styles.infoBox,
                { backgroundColor: isDark ? "#2A2A2A" : "#FFF3CD" },
              ]}
            >
              <Ionicons name="information-circle" size={16} color="#FF9500" />
              <Text
                style={[
                  styles.infoText,
                  { color: isDark ? "#FFF" : "#856404" },
                ]}
              >
                Enter the NAV on the day your SIP was executed, not today's NAV
              </Text>
            </View>
          </View>

          {/* Buttons */}
          <View style={styles.buttons}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onClose}
            >
              <Text
                style={[
                  styles.buttonText,
                  { color: isDark ? "#FFF" : "#007AFF" },
                ]}
              >
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.button,
                styles.submitButton,
                (!amount || !nav) && styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={!amount || !nav}
            >
              <Text style={styles.submitText}>Add Installment</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modal: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 20,
    padding: 24,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  form: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
    marginTop: 4,
  },
  input: {
    padding: 14,
    borderRadius: 12,
    fontSize: 16,
    marginBottom: 12,
  },
  preview: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    gap: 12,
    marginBottom: 12,
  },
  previewText: {
    flex: 1,
  },
  previewLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  previewValue: {
    fontSize: 18,
    fontWeight: "700",
  },
  infoBox: {
    flexDirection: "row",
    padding: 12,
    borderRadius: 10,
    alignItems: "flex-start",
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
  },
  buttons: {
    flexDirection: "row",
    gap: 12,
  },
  button: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#007AFF",
  },
  submitButton: {
    backgroundColor: "#007AFF",
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "700",
  },
  submitText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
