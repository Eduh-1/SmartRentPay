import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";

export default function PaymentSuccess() {
  const router = useRouter();

  return (
    <View style={styles.container}>

      <View style={styles.card}>

        <Text style={styles.check}>✅</Text>

        <Text style={styles.title}>Payment Successful</Text>

        <Text style={styles.msg}>
          Your MPesa payment has been received successfully.
        </Text>

        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => router.replace("/payments" as any)}
        >
          <Text style={styles.btnText}>View Payments</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={() => router.replace("/(tenant)/dashboard" as any)}
        >
          <Text style={styles.secondaryText}>Back to Dashboard</Text>
        </TouchableOpacity>

      </View>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  card: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 30,
    alignItems: "center",

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 15,
    elevation: 6,
  },

  check: {
    fontSize: 70,
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginTop: 10,
  },

  msg: {
    marginTop: 10,
    color: "#64748b",
    textAlign: "center",
  },

  primaryBtn: {
    marginTop: 30,
    backgroundColor: "#16a34a",
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 12,
  },

  btnText: {
    color: "#fff",
    fontWeight: "bold",
  },

  secondaryBtn: {
    marginTop: 12,
  },

  secondaryText: {
    color: "#2563eb",
    fontWeight: "600",
  },

});