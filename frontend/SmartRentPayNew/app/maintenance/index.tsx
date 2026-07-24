import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import { useEffect, useState } from "react";
import api from "@/src/api/axios";
import { endpoints } from "@/src/api/endpoints"; // ✅ import
import { useRouter } from "expo-router";
import { useAuth } from "@/src/api/authcontext";

export default function MaintenanceList() {
  const { user } = useAuth();
  const router = useRouter();
  const [requests, setRequests] = useState<any[]>([]);

  const fetchRequests = async () => {
    // ✅ FIX: use endpoints.properties.maintenance
    const res = await api.get(endpoints.properties.maintenance);
    setRequests(res.data.results || res.data);
  };

  useEffect(() => {
    fetchRequests();
  }, []);
  
  const startFix = async (id: any) => {
    try {
      // ✅ FIX: use endpoints.properties.maintenance + id
      await api.patch(`${endpoints.properties.maintenance}${id}/`, {
        status: "in_progress",
      });
      setRequests(prev =>
        prev.map(r =>
          r.id === id ? { ...r, status: "in_progress" } : r
        )
      );
    } catch (err) {
      console.log("Failed starting fix", err);
    }
  };

  const markCompleted = async (id: any) => {
    try {
      await api.patch(`${endpoints.properties.maintenance}${id}/`, {
        status: "completed",
      });
      setRequests((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.log("Failed updating maintenance", err);
    }
  };

  return (
    <ScrollView style={{ padding: 16 }}>
      {user?.role === "tenant" && (
        <TouchableOpacity
          style={{
            backgroundColor: "#2563eb",
            padding: 14,
            borderRadius: 10,
            alignItems: "center",
            marginBottom: 16,
          }}
          onPress={() => router.push("/maintenance/create" as any)}
        >
          <Text style={{ color: "#fff", fontWeight: "bold" }}>
            + New Maintenance Request
          </Text>
        </TouchableOpacity>
      )}
      {requests
        .filter((r) => r.status !== "completed")
        .map((r) => (
          <View key={r.id} style={styles.card}>
            <TouchableOpacity
              onPress={() => router.push(`/maintenance/${r.id}` as any)}
            >
              <Text style={styles.title}>
                {r.title || "Maintenance Request"}
              </Text>
              <Text
                style={{
                  marginTop: 4,
                  fontWeight: "600",
                  color:
                    r.status === "pending"
                      ? "#f59e0b"
                      : r.status === "in_progress"
                      ? "#2563eb"
                      : "#16a34a",
                }}
              >
                {r.status.replace("_", " ").toUpperCase()}
              </Text>
            </TouchableOpacity>

            {user?.role === "landlord" && r.status === "pending" && (
              <TouchableOpacity
                style={styles.startBtn}
                onPress={() => startFix(r.id)}
              >
                <Text style={styles.startText}>Start Fix</Text>
              </TouchableOpacity>
            )}

            {user?.role === "landlord" && r.status === "in_progress" && (
              <TouchableOpacity
                style={styles.completeBtn}
                onPress={() => markCompleted(r.id)}
              >
                <Text style={styles.completeText}>Mark Completed</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 14,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 4,
  },
  title: {
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 6,
    color: "#0f172a",
  },
  startBtn: {
    marginTop: 10,
    backgroundColor: "#2563eb",
    padding: 10,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  startText: { color: "#fff", fontWeight: "bold" },
  completeBtn: {
    marginTop: 10,
    backgroundColor: "#16a34a",
    padding: 10,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  completeText: { color: "#fff", fontWeight: "bold" },
});