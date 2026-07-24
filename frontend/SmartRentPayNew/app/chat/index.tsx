import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator
} from "react-native";

import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import api from "@/src/api/axios";
import { endpoints } from "@/src/api/endpoints"; // ✅ import
import { useAuth } from "@/src/api/authcontext";

export default function ChatList() {
  const router = useRouter();
  const { user } = useAuth();

  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  function timeAgo(dateString: string) {
    if (!dateString) return "";
    const now = new Date().getTime();
    const created = new Date(dateString).getTime();
    const diff = Math.floor((now - created) / 1000);
    if (diff < 60) return "now";
    const minutes = Math.floor(diff / 60);
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    return `${days}d`;
  }

  const loadRooms = async () => {
    try {
      // ✅ FIX: use endpoints.chat.rooms
      const res = await api.get(endpoints.chat.rooms);
      const roomsData = res.data.results || res.data;
      const roomsWithMessages = await Promise.all(
        roomsData.map(async (room: any) => {
          try {
            // ✅ FIX: use endpoints.chat.messages
            const msgRes = await api.get(endpoints.chat.messages(room.id));
            const messages = msgRes.data.results || msgRes.data;
            const lastMessage = messages.length ? messages[messages.length - 1] : null;
            return { ...room, lastMessage };
          } catch {
            return { ...room, lastMessage: null };
          }
        })
      );
      setRooms(roomsWithMessages);
    } catch (err) {
      console.log("Failed loading rooms", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const renderRoom = ({ item }: any) => {
    const otherUser = item.participants_detail?.find((p: any) => p.id !== user?.id);
    const lastText = item.lastMessage?.text || "Start conversation";
    const lastTime = item.lastMessage?.created_at ? timeAgo(item.lastMessage.created_at) : "";
    return (
      <TouchableOpacity
        style={styles.room}
        onPress={() => router.push(`/chat/${item.id}`)}
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {otherUser?.username?.[0]?.toUpperCase() || "U"}
          </Text>
        </View>
        <View style={styles.roomInfo}>
          <Text style={styles.username}>{otherUser?.username || "User"}</Text>
          <Text style={styles.lastMessage}>{lastText}</Text>
        </View>
        <Text style={styles.time}>{lastTime}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <FlatList
      data={rooms}
      keyExtractor={(item) => item.id.toString()}
      renderItem={renderRoom}
      contentContainerStyle={{ paddingVertical: 8 }}
      ListEmptyComponent={<Text style={styles.empty}>No chats yet</Text>}
    />
  );
}

const styles = StyleSheet.create({
  room: {
    flexDirection: "row",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    alignItems: "center",
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#2563eb",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatarText: { color: "#fff", fontWeight: "bold" },
  roomInfo: { flex: 1 },
  username: { fontWeight: "bold", fontSize: 15 },
  lastMessage: { marginTop: 3, color: "#64748b", fontSize: 13 },
  time: { fontSize: 12, color: "#94a3b8" },
  empty: { textAlign: "center", marginTop: 40, color: "#64748b" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
});