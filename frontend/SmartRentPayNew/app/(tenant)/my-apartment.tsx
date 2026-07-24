import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { useEffect, useState } from "react";
import api from "@/src/api/axios";
import { useRouter } from "expo-router";

export default function MyApartment() {

  const router = useRouter();

  const [apartment, setApartment] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApartment();
  }, []);

  const fetchApartment = async () => {
    try {
      const res = await api.get("/leases/my-apartment/");
      setApartment(res.data);
    } catch (err) {
      console.log("No apartment yet");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Loading apartment...</Text>
      </View>
    );
  }

  if (!apartment) {
    return (
      <View style={styles.center}>
        <Text>You don't have an apartment yet.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      <Text style={styles.title}>My Apartment</Text>

      <View style={styles.card}>
        <Text style={styles.name}>{apartment.property_name}</Text>
        <Text style={styles.info}>Location: {apartment.location}</Text>
        <Text style={styles.info}>Rent: KES {apartment.rent}</Text>
        <Text style={styles.info}>Landlord: {apartment.landlord}</Text>
      </View>

      <TouchableOpacity
        style={styles.btn}
        onPress={() => router.push("/payments/pay")}
      >
        <Text style={styles.btnText}>Pay Rent</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.btn}
        onPress={() => router.push("/maintenance")}
      >
        <Text style={styles.btnText}>Maintenance Request</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.btn}
        onPress={() => router.push("/chat")}
      >
        <Text style={styles.btnText}>Chat with Landlord</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },

  card: {
    padding: 16,
    backgroundColor: "#f1f5f9",
    borderRadius: 12,
    marginBottom: 20,
  },

  name: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 6,
  },

  info: {
    color: "#475569",
  },

  btn: {
    backgroundColor: "#2563eb",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
  },

  btnText: {
    color: "#fff",
    fontWeight: "bold",
  },

});