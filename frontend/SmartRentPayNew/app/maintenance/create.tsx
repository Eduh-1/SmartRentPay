import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView
} from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import api from "@/src/api/axios";
import { endpoints } from "@/src/api/endpoints"; // ✅ import

export default function CreateMaintenance() {
  const router = useRouter();
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const submitRequest = async () => {
    if (!description.trim()) {
      Alert.alert("Describe issue", "Please enter a description");
      return;
    }

    try {
      setLoading(true);
      // ✅ FIX: use endpoints.properties.maintenance
      await api.post(endpoints.properties.maintenance, {
        description: description,
      });
      Alert.alert("Success", "Maintenance request submitted");
      router.replace("/maintenance" as any);
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Failed to submit request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Create Maintenance Request</Text>
      <View style={styles.propertyBox}>
        <Text style={styles.propertyTitle}>Your Maintenance Request</Text>
        <Text style={styles.propertyText}>
          This request will automatically be sent for the property and unit you currently occupy.
        </Text>
      </View>
      <Text style={styles.label}>Describe Issue</Text>
      <TextInput
        style={styles.input}
        multiline
        placeholder="Example: Sink leaking, electricity issue..."
        value={description}
        onChangeText={setDescription}
      />
      <TouchableOpacity
        style={styles.submit}
        onPress={submitRequest}
        disabled={loading}
      >
        <Text style={styles.submitText}>
          {loading ? "Submitting..." : "Submit Request"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f8fafc" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 16, color: "#0f172a" },
  propertyBox: {
    backgroundColor: "#eff6ff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#bfdbfe",
  },
  propertyTitle: { fontWeight: "bold", fontSize: 16, marginBottom: 6, color: "#1e3a8a" },
  propertyText: { color: "#1e40af" },
  label: { marginTop: 10, marginBottom: 6, fontWeight: "bold" },
  input: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    padding: 14,
    minHeight: 110,
    textAlignVertical: "top",
    backgroundColor: "#fff",
  },
  submit: { marginTop: 20, backgroundColor: "#2563eb", padding: 16, borderRadius: 10, alignItems: "center" },
  submitText: { color: "#fff", fontWeight: "bold" },
});