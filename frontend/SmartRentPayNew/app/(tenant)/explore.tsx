import { ScrollView, StyleSheet, Text, View, TouchableOpacity, ActivityIndicator, RefreshControl } from "react-native";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import api from "@/src/api/axios";
import PropertyCard from "@/src/components/propertycard";
import { Property } from "@/src/types/property";
import { endpoints } from "@/src/api/endpoints";

export default function ExploreProperties() {
  const router = useRouter();

  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const fetchProperties = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(endpoints.properties.list);
      
      // 🔍 LOG the actual response shape – check your console!
      console.log("📦 API response:", JSON.stringify(res.data, null, 2));

      let propertiesArray: Property[] = [];

      // Handle paginated { results: [...] }
      if (res.data && Array.isArray(res.data.results)) {
        propertiesArray = res.data.results;
      }
      // Handle direct array response
      else if (Array.isArray(res.data)) {
        propertiesArray = res.data;
      }
      // If it's an object but not array, maybe it's an error or single item
      else if (res.data && typeof res.data === "object") {
        console.warn("Unexpected object response, setting empty array", res.data);
        propertiesArray = [];
      }
      // Fallback
      else {
        propertiesArray = [];
      }

      setProperties(propertiesArray);
    } catch (err: any) {
      console.error("Failed to load properties", err);
      setError(err?.message || "Failed to load properties. Check connection.");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProperties();
    setRefreshing(false);
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.message}>Loading properties...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={fetchProperties}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // SAFETY: ensure properties is an array and has items
  if (!Array.isArray(properties) || properties.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>No properties available yet.</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Text style={styles.title}>Available Properties</Text>
      {properties.map((property) => (
        <PropertyCard
          key={property.id}
          property={property}
          onPress={() =>
            router.push({
              pathname: "/property/[id]",
              params: { id: String(property.id) },
            })
          }
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#f3f4f6",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  message: {
    marginTop: 10,
    fontSize: 16,
    color: "#555",
  },
  error: {
    color: "red",
    marginBottom: 12,
    fontSize: 16,
  },
  retryBtn: {
    backgroundColor: "#2563eb",
    padding: 12,
    borderRadius: 8,
  },
  retryText: {
    color: "#fff",
    fontWeight: "bold",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 12,
  },
});