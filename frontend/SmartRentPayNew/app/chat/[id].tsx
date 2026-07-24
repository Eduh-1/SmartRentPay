import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  KeyboardAvoidingView,
  Platform
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import api from "@/src/api/axios";
import { endpoints } from "@/src/api/endpoints"; // ✅ import
import { useAuth } from "@/src/api/authcontext";
import { storage } from "@/src/api/storage";
import { API_BASE_URL } from "@/src/config/api"; // for WebSocket

export default function ChatRoom() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();

  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState("");

  const socketRef = useRef<WebSocket | null>(null);
  const listRef = useRef<FlatList>(null);

  // load previous messages
  const loadMessages = async () => {
    try {
      // ✅ FIX: use endpoints.chat.messages
      const res = await api.get(endpoints.chat.messages(id));
      setMessages(res.data.results || res.data);
    } catch (err) {
      console.log("Failed loading messages", err);
    }
  };

  // connect websocket
  const connectSocket = async () => {
    const token = await storage.get("accessToken");
    // Build WebSocket URL from API_BASE_URL (replace http:// with ws://, https:// with wss://)
    const wsUrl = API_BASE_URL.replace(/^http/, "ws") + `/ws/chat/${id}/?token=${token}`;
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      console.log("Chat socket connected");
    };
    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setMessages(prev => {
        const exists = prev.find(m => m.id === data.id);
        if (exists) return prev;
        return [...prev, data];
      });
    };
    socket.onerror = (err) => {
      console.log("Socket error", err);
    };
    socket.onclose = () => {
      console.log("Socket closed");
    };
    socketRef.current = socket;
  };

  // send message
  const sendMessage = () => {
    if (!text.trim()) return;
    socketRef.current?.send(JSON.stringify({ message: text }));
    setText("");
  };

  useEffect(() => {
    loadMessages();
    connectSocket();
    return () => {
      socketRef.current?.close();
    };
  }, []);

  const renderItem = ({ item }: any) => {
    const isMine = item.sender === user?.id;
    return (
      <View style={[styles.message, isMine ? styles.myMessage : styles.theirMessage]}>
        {!isMine && <Text style={styles.sender}>{item.sender_username}</Text>}
        <Text style={isMine ? styles.myText : styles.theirText}>{item.text}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={90}
      >
        <FlatList
          ref={listRef}
          data={messages}
          renderItem={renderItem}
          keyboardShouldPersistTaps="handled"
          keyExtractor={(item, index) => item.id ? item.id.toString() : index.toString()}
          contentContainerStyle={{ padding: 16, flexGrow: 1 }}
          style={{ flex: 1 }}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        />
        <View style={styles.inputRow}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Type message..."
            style={styles.input}
          />
          <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
            <Text style={{ color: "#fff", fontWeight: "bold" }}>Send</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  message: { padding: 12, borderRadius: 14, marginBottom: 8, maxWidth: "75%" },
  myMessage: { alignSelf: "flex-end", backgroundColor: "#2563eb" },
  theirMessage: { alignSelf: "flex-start", backgroundColor: "#e5e7eb" },
  myText: { color: "#fff" },
  theirText: { color: "#111" },
  sender: { fontWeight: "bold", marginBottom: 3 },
  inputRow: {
    flexDirection: "row",
    padding: 10,
    borderTopWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fff",
    paddingBottom: Platform.OS === "android" ? 20 : 10,
  },
  input: { flex: 1, borderWidth: 1, borderColor: "#ddd", borderRadius: 10, paddingHorizontal: 12, height: 44 },
  sendBtn: { backgroundColor: "#2563eb", marginLeft: 8, paddingHorizontal: 18, justifyContent: "center", borderRadius: 10 },
  container: { flex: 1, backgroundColor: "#f8fafc" },
});