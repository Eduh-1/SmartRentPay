import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "@/src/api/axios";
import { endpoints } from "@/src/api/endpoints"; // ✅ import
import { useState, useEffect } from "react";
import { useAuth } from "@/src/api/authcontext";

interface Stats {
  total_properties: number;
  total_units: number;
  pending_maintenance: number;
  total_collected: number;
}

export default function LandlordDashboard() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  const [stats, setStats] = useState<Stats | null>(null);
  const [unread, setUnread] = useState(0);

  if (loading) return null;

  const loadUnread = async () => {
    if (!user) return;
    try {
      // ✅ FIX: use endpoints.notifications.unread
      const res = await api.get(endpoints.notifications.unread);
      setUnread(res.data.unread_count ?? res.data.count ?? 0);
    } catch (error: any) {
      if (error?.response?.status === 401) return;
      console.log("Unread fetch failed", error);
    }
  };

  const loadStats = async () => {
    if (!user) return;
    try {
      // ✅ FIX: use /api/ prefix for analytics
      // If you have this in endpoints, use endpoints.analytics.landlord
      const res = await api.get("/api/analytics/landlord/");
      setStats(res.data);
    } catch (error: any) {
      if (error?.response?.status === 401) return;
      console.log("Stats load failed", error);
    }
  };

  useEffect(() => {
    if (!user) return;
    let active = true;
    const init = async () => {
      if (!active) return;
      await loadUnread();
      await loadStats();
    };
    init();
    const interval = setInterval(() => {
      if (user) {
        loadUnread();
      }
    }, 8000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [user]);

  const displayName = user?.full_name || user?.username || "Landlord";

  const Item = ({ icon, label, route }: any) => (
    <TouchableOpacity style={styles.card} onPress={() => router.push(route)}>
      <View style={styles.iconCircle}>
        <Ionicons name={icon} size={34} color="#2563eb" />
        {label === "Notifications" && unread > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{unread}</Text>
          </View>
        )}
      </View>
      <Text style={styles.label}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.headerCard}>
        <TouchableOpacity onPress={logout} style={styles.logoutIcon}>
          <Ionicons name="log-out-outline" size={22} color="#ef4444" />
        </TouchableOpacity>
        <Text style={styles.greeting}>Welcome back 👋</Text>
        <Text style={styles.username}>{displayName}</Text>
        <Text style={styles.subtext}>Manage your properties, tenants & income</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats?.total_properties ?? "-"}</Text>
          <Text style={styles.statLabel}>Properties</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats?.total_units ?? "-"}</Text>
          <Text style={styles.statLabel}>Units</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats?.pending_maintenance ?? "-"}</Text>
          <Text style={styles.statLabel}>Maintenance</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>KES {stats?.total_collected ?? 0}</Text>
          <Text style={styles.statLabel}>Collected</Text>
        </View>
      </View>

      <View style={styles.grid}>
        <Item icon="business-outline" label="My Properties" route="/(landlord)/home" />
        <Item icon="chatbubble-outline" label="Tenant Chats" route="/chat" />
        <Item icon="cash-outline" label="Payments" route="/(landlord)/payments" />
        <Item icon="notifications-outline" label="Notifications" route="/notifications" />
        <Item icon="stats-chart-outline" label="Analytics" route="/(landlord)/analytics" />
        <Item icon="construct-outline" label="Maintenance" route="/maintenance" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f8fafc" },
  statsRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  statCard: {
    width: "48%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  statNumber: { fontSize: 22, fontWeight: "bold", color: "#0f172a" },
  statLabel: { marginTop: 4, color: "#64748b" },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginTop: 10 },
  card: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 22,
    paddingHorizontal: 10,
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  label: { marginTop: 10, fontWeight: "600", color: "#0f172a" },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#eff6ff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -6,
    backgroundColor: "#ef4444",
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: { color: "#fff", fontSize: 10 },
  headerCard: { backgroundColor: "#2563eb", borderRadius: 20, padding: 20, marginBottom: 20 },
  greeting: { fontSize: 14, color: "#dbeafe" },
  username: { fontSize: 24, fontWeight: "bold", marginTop: 4, color: "white" },
  subtext: { marginTop: 6, color: "#e0f2fe" },
  logoutIcon: { position: "absolute", top: 0, right: 0, padding: 6 },
});