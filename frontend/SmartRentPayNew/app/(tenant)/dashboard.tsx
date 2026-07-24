import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "@/src/api/axios";
import { useState, useEffect } from "react";
import { useAuth } from "@/src/api/authcontext";
import { UI } from "@/src/ui";
import { endpoints } from "@/src/api/endpoints";

export default function TenantDashboard() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  const [unread, setUnread] = useState(0);
  const [hasApartment, setHasApartment] = useState(false);

  if (loading) return null;

  const loadUnread = async () => {
    if (!user) return;

    try {
      const res = await api.get(endpoints.notifications.unread);
      setUnread(res.data.unread_count ?? 0);
    } catch (error: any) {
      if (error?.response?.status === 401) return;
      console.log("unread error:", error);
    }
  };

  const checkApartment = async () => {
    if (!user) return;

    try {
      const res = await api.get(endpoints.leases.list);
      if (res.data?.length > 0) {
         setHasApartment(true);
     } else {
        setHasApartment(false);
     }

    } catch (error: any) {
      if (error?.response?.status === 401) return;
      console.log("apartment error:", error);
      setHasApartment(false);
    }
  };

  useEffect(() => {
  if (!user) return;

  let active = true;

  const init = async () => {
    if (!active) return;
    await loadUnread();
    await checkApartment();
  };

  init();

  const interval = setInterval(() => {
    if (active) {
      loadUnread();
      checkApartment();
    }
  }, 15000); // ⬅️ increased from 5s to 15s

  return () => {
    active = false;
    clearInterval(interval);
  };
 }, [user]);

  const displayName = user?.full_name || user?.username || "Tenant";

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
    <ScrollView style={UI.screen} showsVerticalScrollIndicator={false}>
      <View style={styles.headerCard}>
        <TouchableOpacity onPress={logout} style={styles.logoutIcon}>
          <Ionicons name="log-out-outline" size={22} color="#ef4444" />
        </TouchableOpacity>

        <Text style={styles.greeting}>
          Welcome back 👋
        </Text>

        <Text style={styles.username}>
          {displayName}
        </Text>

        <Text style={styles.subtext}>
          Manage your rent, maintenance & notifications
        </Text>
      </View>

      <View style={styles.grid}>
        <Item
          icon="home-outline"
          label={hasApartment ? "My Apartment" : "Explore Properties"}
          route={hasApartment ? "/(tenant)/my-apartment" : "/(tenant)/explore"}
        />

        <Item icon="chatbubble-outline" label="Maintenance Chat" route="/chat" />

        <Item icon="card-outline" label="Payments" route="/payments" />

        <Item icon="notifications-outline" label="Notifications" route="/notifications" />

        <Item icon="construct-outline" label="Maintenance Requests" route="/maintenance" />

        <Item icon="add-circle-outline" label="Report Issue" route="/maintenance/create" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#eff6ff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },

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

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 10,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e293b",
    textAlign: "center",
  },

  headerCard: {
    backgroundColor: "#2563eb",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
  },

  greeting: {
    fontSize: 14,
    color: "#dbeafe",
  },

  username: {
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 4,
    color: "white",
  },

  subtext: {
    marginTop: 6,
    color: "#e0f2fe",
  },

  logoutIcon: {
    position: "absolute",
    top: 0,
    right: 0,
    padding: 6
  },

  badge: {
    position: "absolute",
    top: -2,
    right: -2,
    backgroundColor: "#ef4444",
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4
  },

  badgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "bold"
  }
});