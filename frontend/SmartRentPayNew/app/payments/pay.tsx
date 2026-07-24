import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useState } from "react";
import { useRouter, useLocalSearchParams } from "expo-router";
import api from "@/src/api/axios";

export default function PayRentScreen() {
  const router = useRouter();
  const { propertyId, unitId, amount, name } = useLocalSearchParams();

  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  
 const payMpesa = async () => {
  if (!phone) {
    Alert.alert("Enter phone number");
    return;
  }

  setLoading(true);

  let formattedPhone = phone;

  if (phone.startsWith("0")) {
    formattedPhone = "254" + phone.substring(1);
  }

  console.log("PHONE:", formattedPhone);
  console.log("AMOUNT:", amount);
  console.log("PROPERTY ID:", propertyId);
  console.log("UNIT ID:", unitId);

  try {

    let res;

    if (propertyId && amount) {

      res = await api.post("/payments/mpesa-pay/", {
        phone: formattedPhone,
        amount: Number(amount),
        property: Number(propertyId),
        unit: Number(unitId),
      });

    } else {

      res = await api.post("/payments/pay-rent/", {
        phone: formattedPhone,
      });

    }

    console.log("MPESA RESPONSE:", res.data);

    Alert.alert(
      "Payment Request Sent",
      "Complete the payment on your phone.",
      [
        {
          text: "OK",
          onPress: () => router.replace("/(tenant)/dashboard"),
        },
      ]
    );

  } catch (error: any) {

    console.log("MPESA ERROR:", error.response?.data);

    Alert.alert(
      "Payment Error",
      JSON.stringify(error.response?.data)
    );

  } finally {
    setLoading(false);
  }
};
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pay Rent via MPesa</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Apartment</Text>
        <Text style={styles.apartment}>🏠 {name}</Text>

        <Text style={styles.label}>Monthly Rent</Text>
        <Text style={styles.amount}>
           KES {Number(amount).toLocaleString()}
        </Text>
      </View>

      <Text style={styles.label}>MPesa Phone Number</Text>
      <TextInput
        style={styles.input}
        placeholder="07XXXXXXXX"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
      />

      <TouchableOpacity style={styles.btn} onPress={payMpesa} disabled={loading}>
        <Text style={styles.btnText}>
          {loading ? "Processing..." : "Pay Now"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  label: { marginTop: 10, marginBottom: 5, fontWeight: "bold" },
  amount: { fontSize: 18, color: "#16a34a", marginBottom: 10 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    borderRadius: 8,
  },
  btn: {
    marginTop: 20,
    backgroundColor: "#2563eb",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
  },
  btnText: { color: "#fff", fontWeight: "bold" },

  card: {
  backgroundColor: "#f8fafc",
  padding: 16,
  borderRadius: 12,
  marginBottom: 20,
},
  apartment: {
  fontSize: 18,
  fontWeight: "bold",
  marginBottom: 10,
},
});
