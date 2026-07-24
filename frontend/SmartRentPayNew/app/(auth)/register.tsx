import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import axios from "axios";
import { useRouter } from "expo-router";
import { UI } from "@/src/ui";
import { API_BASE_URL } from "@/src/config/api";

const API_URL = `${API_BASE_URL}/api/accounts/users/`;

export default function RegisterScreen() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("tenant");
  const [error, setError] = useState("");

  const handleRegister = async () => {
    setError("");

    if (!fullName.trim()) {
      setError("Full name is required");
      return;
    }

    if (!phone.trim()) {
      setError("Phone number is required");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    const username = fullName
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "_");

    try {
      await axios.post(API_URL, {
        username,
        full_name: fullName.trim(),
        email,
        password,
        role,
        phone,
      });

      router.replace("/login");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const data = err.response?.data;

        console.log("REGISTER ERROR:", data);

        if (data?.password) {
          setError(data.password[0]);
        } else if (data?.username) {
          setError(data.username[0]);
        } else if (data?.full_name) {
          setError(data.full_name[0]);
        } else if (data?.phone) {
          setError(data.phone[0]);
        } else {
          setError("Registration failed");
        }
      } else {
        setError("Something went wrong");
      }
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
        <Text style={styles.title}>Create Account</Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TextInput
          style={UI.input}
          placeholder="Full name (e.g. Edwin Ngugi)"
          value={fullName}
          onChangeText={setFullName}
        />

        <TextInput
          style={UI.input}
          placeholder="Phone (07XXXXXXXX)"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />

        <TextInput
          style={UI.input}
          placeholder="Email (optional)"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
        />

        <View style={styles.passwordWrap}>
          <TextInput
            style={styles.passwordInput}
            placeholder="Password (min 8 characters)"
            value={password}
            onChangeText={(text) => {
              setPassword(text);

              if (text.length > 0 && text.length < 8) {
                setError("Password must be at least 8 characters");
              } else {
                setError("");
              }
            }}
            secureTextEntry={!showPassword}
          />

          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeBtn}
          >
            <Ionicons
              name={showPassword ? "eye-off-outline" : "eye-outline"}
              size={22}
              color="#64748b"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.roleContainer}>
          <TouchableOpacity
            style={[styles.roleBtn, role === "tenant" && styles.activeRole]}
            onPress={() => setRole("tenant")}
          >
            <Text style={{ color: role === "tenant" ? "white" : "#111" }}>
              Tenant
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.roleBtn, role === "landlord" && styles.activeRole]}
            onPress={() => setRole("landlord")}
          >
            <Text style={{ color: role === "landlord" ? "white" : "#111" }}>
              Landlord
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={UI.buttonPrimary} onPress={handleRegister}>
          <Text style={UI.buttonText}>Register</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.link}>Back to login</Text>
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
  roleContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 12,
  },
  roleBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
  },
  activeRole: {
    backgroundColor: "#16a34a",
    borderColor: "#16a34a",
  },
  passwordWrap: {
    position: "relative",
    marginBottom: 16,
  },

  passwordInput: {
    ...UI.input,
    marginBottom: 0,
    paddingRight: 48,
  },

  eyeBtn: {
    position: "absolute",
    right: 14,
    top: 14,
  },
});