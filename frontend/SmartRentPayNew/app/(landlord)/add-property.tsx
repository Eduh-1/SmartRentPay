import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView
} from "react-native";

import { useState } from "react";
import api from "@/src/api/axios";
import { endpoints } from "@/src/api/endpoints"; // ✅ import
import { useRouter } from "expo-router";

export default function AddProperty() {
  const router = useRouter();
  const [rent, setRent] = useState("");
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const createProperty = async () => {
    if (!name.trim() || !location.trim()) {
      Alert.alert("Missing fields", "Property name and location are required.");
      return;
    }
    try {
      setLoading(true);
      // ✅ FIX: use endpoints.properties.list (which is /api/properties/properties/)
      await api.post(endpoints.properties.list, {
        name,
        location,
        description,
        rent_amount: rent
      });
      Alert.alert("Success", "Property created successfully");
      router.back();
    } catch (err) {
      console.error("Create property failed", err);
      Alert.alert("Error", "Failed to create property");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Add New Property</Text>
        <Text style={styles.subtitle}>Create a property listing for tenants to view and rent.</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.label}>Property Name</Text>
        <TextInput
          placeholder="Example: Green Valley Apartments"
          style={styles.input}
          value={name}
          onChangeText={setName}
        />
        <Text style={styles.label}>Location</Text>
        <TextInput
          placeholder="Example: Nairobi, Westlands"
          style={styles.input}
          value={location}
          onChangeText={setLocation}
        />
        <Text style={styles.label}>Description</Text>
        <TextInput
          placeholder="Describe the property, amenities, surroundings..."
          style={styles.textArea}
          value={description}
          onChangeText={setDescription}
          multiline
        />
        <Text style={styles.label}>Rent (KES)</Text>
        <TextInput
          placeholder="Example: 15000"
          style={styles.input}
          value={rent}
          onChangeText={setRent}
          keyboardType="numeric"
        />
        <TouchableOpacity
          style={styles.button}
          onPress={createProperty}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Create Property</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:{ flex:1, backgroundColor:"#f8fafc", padding:20 },
  header:{ marginBottom:20 },
  title:{ fontSize:24, fontWeight:"bold", color:"#0f172a" },
  subtitle:{ marginTop:4, color:"#64748b" },
  card:{ backgroundColor:"#fff", padding:22, borderRadius:16, shadowColor:"#000", shadowOpacity:0.05, shadowRadius:8, elevation:3 },
  label:{ fontWeight:"600", marginBottom:6, color:"#334155" },
  input:{ borderWidth:1, borderColor:"#e2e8f0", borderRadius:12, padding:14, marginBottom:16, backgroundColor:"#fff" },
  textArea:{ borderWidth:1, borderColor:"#e2e8f0", borderRadius:12, padding:14, marginBottom:18, minHeight:100, textAlignVertical:"top" },
  button:{ backgroundColor:"#2563eb", padding:16, borderRadius:12, alignItems:"center" },
  buttonText:{ color:"#fff", fontWeight:"bold", fontSize:15 }
});