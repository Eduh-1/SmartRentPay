import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect } from "react";
import api from "@/src/api/axios";
import { useAuth } from "@/src/api/authcontext";
import { endpoints } from "@/src/api/endpoints"; // ✅ import

export default function MaintenanceDetail() {
  const { user } = useAuth();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  useEffect(() => {
    if (!user || !id) return;

    const loadRequest = async () => {
      try {
        // ✅ FIX: use endpoints.properties.maintenance + detail path
        const res = await api.get(`${endpoints.properties.maintenance}${id}/`);
        const request = res.data;

        if (request.chat_room) {
          router.replace(`/chat/${request.chat_room}`);
        }
      } catch (err) {
        console.error("Failed to load maintenance request", err);
      }
    };

    loadRequest();
  }, [id, user]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" />
      <Text style={styles.text}>Opening chat...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    marginTop: 10,
    color: "#64748b",
  },
});