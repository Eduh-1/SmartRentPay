import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  ScrollView
} from "react-native";

import { useEffect, useState } from "react";
import api from "@/src/api/axios";
import { endpoints } from "@/src/api/endpoints"; // ✅ import

export default function LandlordAnalytics() {
  const [data, setData] = useState<any>(null);

  const load = async () => {
    try {
      // ✅ FIX: use endpoint with /api/ prefix
      // Assuming your backend has /api/analytics/landlord/
      const res = await api.get("/api/analytics/landlord/");
      setData(res.data);
    } catch (err) {
      console.log("Analytics load failed", err);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (!data) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Analytics Overview</Text>
        <Text style={styles.subtitle}>Track your properties performance and income</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.card}>
          <Text style={styles.label}>Properties</Text>
          <Text style={styles.value}>{data.total_properties}</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.label}>Units</Text>
          <Text style={styles.value}>{data.total_units}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.card}>
          <Text style={styles.label}>Active Leases</Text>
          <Text style={styles.value}>{data.total_active_leases}</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.label}>Maintenance</Text>
          <Text style={styles.value}>{data.pending_maintenance}</Text>
        </View>
      </View>

      <View style={styles.cardFull}>
        <Text style={styles.label}>Total Collected</Text>
        <Text style={styles.bigValue}>KES {data.total_collected}</Text>
      </View>

      <View style={styles.incomeSection}>
        <Text style={styles.sectionTitle}>Last 6 Months Income</Text>
        {data.monthly.map((m: any, i: number) => (
          <View key={i} style={styles.monthRow}>
            <Text style={styles.monthLabel}>{m.month_start}</Text>
            <Text style={styles.monthValue}>KES {m.total}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f8fafc" },
  loading: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { marginBottom: 20 },
  title: { fontSize: 24, fontWeight: "bold", color: "#0f172a" },
  subtitle: { marginTop: 4, color: "#64748b" },
  statsRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  card: {
    width: "48%",
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  cardFull: {
    backgroundColor: "#fff",
    padding: 22,
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  label: { color: "#64748b" },
  value: { fontSize: 20, fontWeight: "bold", marginTop: 4 },
  bigValue: { fontSize: 26, fontWeight: "bold", marginTop: 6, color: "#2563eb" },
  incomeSection: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: { fontWeight: "bold", fontSize: 16, marginBottom: 12 },
  monthRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  monthLabel: { color: "#334155" },
  monthValue: { fontWeight: "600" },
});