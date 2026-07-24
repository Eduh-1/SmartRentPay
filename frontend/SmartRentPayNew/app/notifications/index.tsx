import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { useEffect, useState } from "react";
import api from "@/src/api/axios";
import { endpoints } from "@/src/api/endpoints"; // ✅ import
import { useAuth } from "@/src/api/authcontext";
import { useRouter } from "expo-router";

export default function NotificationsScreen() {
  const { user, loading } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  const loadNotifications = async () => {
    try {
      // ✅ FIX: use endpoints.notifications.list (includes /api/)
      const res = await api.get(endpoints.notifications.list);
      setNotifications(res.data.results || res.data);
    } catch (err) {
      console.log("Failed to load notifications", err);
    } finally {
      setRefreshing(false);
    }
  };

  const markAllRead = async () => {
    try {
      // ✅ FIX: add /api/ prefix (adjust if your backend route differs)
      await api.post("/api/notifications/mark_all_read/");
      loadNotifications();
    } catch (err) {
      console.log("Mark read failed", err);
    }
  };

  useEffect(() => {
    if (loading) return;
    if (!user) return;
    loadNotifications();
    const interval = setInterval(() => {
      loadNotifications();
    }, 10000);
    return () => clearInterval(interval);
  }, [user, loading]);

  function handleNotificationPress(item: any) {
    if (item.type === "maintenance") {
      router.push(`/maintenance/${item.reference_id}`);
    }
    if (item.type === "chat") {
      router.push(`/chat/${item.reference_id}`);
    }
  }

  function timeAgo(dateString: string) {
    const now = new Date().getTime();
    const created = new Date(dateString).getTime();
    const diff = Math.floor((now - created) / 1000);
    if (diff < 60) return "Just now";
    const minutes = Math.floor(diff / 60);
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hr ago`;
    const days = Math.floor(hours / 24);
    return `${days} day ago`;
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <TouchableOpacity onPress={markAllRead} style={styles.markBtn}>
        <Text style={{ color: "#fff", fontWeight: "bold" }}>Mark All Read</Text>
      </TouchableOpacity>
      <FlatList
        data={notifications}
        keyExtractor={(item: any) => item.id.toString()}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadNotifications();
            }}
          />
        }
        renderItem={({ item }: any) => (
          <TouchableOpacity
            onPress={() => handleNotificationPress(item)}
            style={[
              styles.card,
              { backgroundColor: item.is_read ? "#fff" : "#eff6ff" },
            ]}
          >
            <Text style={styles.message}>{item.message}</Text>
            {item.created_at && (
              <Text style={styles.time}>{timeAgo(item.created_at)}</Text>
            )}
            <Text style={styles.tapHint}>Tap to view</Text>
            {!item.is_read && <View style={styles.unreadDot} />}
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No notifications yet</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, borderBottomWidth: 1, borderBottomColor: "#f1f5f9" },
  message: { fontSize: 15, color: "#0f172a", fontWeight: "500" },
  time: { marginTop: 4, fontSize: 12, color: "#64748b" },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#2563eb",
    position: "absolute",
    right: 16,
    top: 20,
  },
  markBtn: { padding: 15, backgroundColor: "#2563eb", alignItems: "center" },
  tapHint: { marginTop: 4, fontSize: 12, color: "#94a3b8" },
  empty: { textAlign: "center", marginTop: 40, color: "#64748b" },
});