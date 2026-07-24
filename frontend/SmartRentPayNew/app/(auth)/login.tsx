import { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image } from "react-native";
import { useAuth } from "@/src/api/authcontext";
import { useRouter } from "expo-router";
import { UI } from "@/src/ui";

export default function LoginScreen() {
  const { login, user } = useAuth();
  const router = useRouter();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;

    if (user.role === "landlord") {
      router.replace("/(landlord)/dashboard" as any);
    } else {
      router.replace("/(tenant)/dashboard" as any);
    }
  }, [user]);

  const handleLogin = async () => {
    setError("");

    if (!identifier.trim()) {
      setError("Full name or username is required");
      return;
    }

    if (!password.trim()) {
      setError("Password is required");
      return;
    }

    try {
      const formattedUsername = identifier
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "_");

      await login(formattedUsername, password);
    } catch (err: any) {
      console.error("LOGIN ERROR:", err?.response?.data || err.message);
      setError(
        err?.response?.data?.detail ||
        "Login failed. Check your credentials and try again."
      );
    }
  };

  return (
    <View style={UI.centerScreen}>
      <View style={{ alignItems: "center", marginBottom: 30 }}>
        <Image
          source={require("@/assets/images/icon.png")}
          style={{ width: 90, height: 90, borderRadius: 20 }}
          resizeMode="contain"
        />
      </View>

      <View style={UI.card}>
        <Text style={styles.title}>Welcome Back</Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TextInput
          style={UI.input}
          placeholder="Full name or username"
          value={identifier}
          onChangeText={setIdentifier}
          autoCapitalize="none"
        />

        <TextInput
          style={UI.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity style={UI.buttonPrimary} onPress={handleLogin}>
          <Text style={UI.buttonText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push("/register")}>
          <Text style={styles.link}>Create an account</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 24,
  },

  link: {
    marginTop: 16,
    textAlign: "center",
    color: "#2563eb",
  },

  error: {
    color: "red",
    textAlign: "center",
    marginBottom: 12,
  },
});