import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { useEffect, useState } from "react";
import api from "@/src/api/axios";
import { useRouter } from "expo-router";
import { useAuth } from "@/src/api/authcontext";
import { endpoints } from "@/src/api/endpoints"; // ✅ import endpoints

export default function PaymentsScreen() {
  const { user } = useAuth();
  const router = useRouter();

  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    fetchPayments();

    const interval = setInterval(() => {
      fetchPayments();
    }, 5000);

    return () => clearInterval(interval);
  }, [user]);

  const fetchPayments = async () => {
    try {
      // ✅ FIX: use endpoint from config
      const res = await api.get(endpoints.payments.list);
      setPayments(res.data.results || res.data);
    } catch (err) {
      console.error("Failed to load payments", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Loading payments...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Payments</Text>

      {payments.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No payments yet</Text>
        </View>
      )}

      {payments.map((p) => (
        <View key={p.id} style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.amount}>KES {p.amount}</Text>
            <Text
              style={[
                styles.status,
                p.status?.toLowerCase() === "paid"
                  ? styles.paid
                  : p.status?.toLowerCase() === "pending"
                  ? styles.pending
                  : styles.failed,
              ]}
            >
              {p.status?.toLowerCase() === "paid"
                ? "Successful"
                : p.status?.toLowerCase() === "pending"
                ? "Processing"
                : "Failed"}
            </Text>
          </View>
          <Text style={styles.date}>
            {new Date(p.created_at).toLocaleDateString()}
          </Text>
        </View>
      ))}

      <TouchableOpacity
        style={styles.payBtn}
        onPress={() => router.push("/payments/pay" as any)}
      >
        <Text style={styles.payText}>💳 Pay Rent</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  card: {
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#f3f4f6",
    marginBottom: 10,
  },
  amount: { fontWeight: "bold", fontSize: 16 },
  payBtn: {
    marginTop: 30,
    backgroundColor: "#16a34a",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  payText: { color: "#fff", fontWeight: "bold" },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  status: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    fontSize: 12,
    fontWeight: "bold",
  },
  paid: {
    backgroundColor: "#dcfce7",
    color: "#16a34a",
  },
  pending: {
    backgroundColor: "#fef3c7",
    color: "#d97706",
  },
  failed: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
  },
  date: {
    marginTop: 4,
    color: "#64748b",
  },
  empty: {
    marginTop: 30,
    alignItems: "center",
  },
  emptyText: {
    color: "#64748b",
  },
});