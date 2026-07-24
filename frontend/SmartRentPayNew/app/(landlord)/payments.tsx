import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useEffect, useState } from "react";
import api from "@/src/api/axios";
import { endpoints } from "@/src/api/endpoints"; // ✅ import

type Payment = {
  id: number;
  tenant_name?: string;
  property_name?: string;
  amount: string | number;
  payment_type?: string;
  status: string;
  date?: string;
};

export default function LandlordPayments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPayments = async () => {
    try {
      // ✅ FIX: use endpoints.payments.list (which is /api/payments/)
      const res = await api.get(endpoints.payments.list);
      setPayments(res.data.results || res.data);
    } catch (err) {
      console.error("Failed to load landlord payments", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPayments();
  };

  const renderItem = ({ item }: { item: Payment }) => (
    <View style={styles.card}>
      <Text style={styles.title}>
        {item.property_name || "Property Payment"}
      </Text>
      <Text style={styles.meta}>
        Tenant: {item.tenant_name || "Unknown tenant"}
      </Text>
      <Text style={styles.amount}>
        KES {Number(item.amount || 0).toLocaleString()}
      </Text>
      <Text style={styles.meta}>
        Type: {item.payment_type || "rent"}
      </Text>
      <Text
        style={[
          styles.status,
          item.status?.toLowerCase() === "paid" ||
          item.status?.toLowerCase() === "successful"
            ? styles.paid
            : item.status?.toLowerCase() === "pending"
            ? styles.pending
            : styles.failed,
        ]}
      >
        {item.status}
      </Text>
      <Text style={styles.date}>
        {item.date ? new Date(item.date).toLocaleString() : ""}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.infoText}>Loading payments...</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={payments}
      keyExtractor={(item) => item.id.toString()}
      renderItem={renderItem}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      ListEmptyComponent={
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>No payments yet</Text>
          <Text style={styles.emptyText}>
            Tenant rent payments will appear here.
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#f8fafc",
    flexGrow: 1,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  infoText: {
    marginTop: 10,
    color: "#64748b",
  },
  emptyBox: {
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 30,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 6,
    color: "#0f172a",
  },
  emptyText: {
    color: "#64748b",
    textAlign: "center",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  title: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#0f172a",
    marginBottom: 6,
  },
  meta: {
    color: "#475569",
    marginBottom: 4,
  },
  amount: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#16a34a",
    marginVertical: 8,
  },
  status: {
    fontWeight: "bold",
    marginTop: 4,
    marginBottom: 6,
  },
  paid: {
    color: "#16a34a",
  },
  pending: {
    color: "#d97706",
  },
  failed: {
    color: "#dc2626",
  },
  date: {
    color: "#64748b",
    fontSize: 12,
    marginTop: 4,
  },
});