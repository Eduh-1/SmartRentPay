import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";

import { useEffect, useState } from "react";
import api from "@/src/api/axios";
import { endpoints } from "@/src/api/endpoints"; // ✅ import
import { useRouter } from "expo-router";
import PropertyCard from "@/src/components/propertycard";

export default function LandlordHome() {
  const router = useRouter();
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      // ✅ FIX: use endpoints.properties.list (which is /api/properties/properties/)
      const res = await api.get(endpoints.properties.list);
      setProperties(res.data.results || res.data);
    } catch (err) {
      console.error("Failed to load landlord properties", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchProperties();
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading your properties...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.title}>My Properties</Text>
        <Text style={styles.subtitle}>Manage your properties and upload media</Text>
      </View>

      <TouchableOpacity
        style={styles.addBtn}
        onPress={() => router.push("/(landlord)/add-property" as any)}
      >
        <Text style={styles.addText}>+ Add New Property</Text>
      </TouchableOpacity>

      {properties.length === 0 && (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>No properties yet</Text>
          <Text style={styles.emptyText}>Start by adding your first property listing.</Text>
        </View>
      )}

      {properties.map((property) => (
        <PropertyCard
          key={property.id}
          property={property}
          onPress={() => router.push(`/(landlord)/upload-media?id=${property.id}` as any)}
          onDeleted={fetchProperties}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc", padding: 20 },
  header: { marginBottom: 20 },
  title: { fontSize: 24, fontWeight: "bold", color: "#0f172a" },
  subtitle: { marginTop: 4, color: "#64748b" },
  loading: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { marginTop: 10, color: "#64748b" },
  addBtn: { backgroundColor: "#2563eb", padding: 16, borderRadius: 12, alignItems: "center", marginBottom: 20 },
  addText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  emptyBox: {
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 10,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  emptyTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 6 },
  emptyText: { color: "#64748b" },
});