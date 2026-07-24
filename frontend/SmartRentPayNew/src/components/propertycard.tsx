import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import ImageSlider from "./imageslider";
import { Property } from "@/src/types/property";
import { useAuth } from "@/src/api/authcontext";
import api from "@/src/api/axios";
import { endpoints } from "@/src/api/endpoints"; // ✅ import

interface Props {
  property: Property;
  onPress?: () => void;
  onDeleted?: () => void;
}

export default function PropertyCard({ property, onPress, onDeleted }: Props) {
  const { user } = useAuth();

  const images = property.images?.map((img: any) => img.image) || [];
  const isLandlord = user?.role === "landlord";

  const buttonText = isLandlord ? "Manage Property" : "View Details";

  const handleDelete = () => {
    Alert.alert(
      "Delete Property",
      `Are you sure you want to delete "${property.name || property.title}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: confirmDelete,
        },
      ]
    );
  };

  const confirmDelete = async () => {
    try {
      // ✅ FIX: use endpoints.properties.detail
      await api.delete(endpoints.properties.detail(property.id));
      Alert.alert("Success", "Property deleted successfully");
      onDeleted?.();
    } catch (err: any) {
      console.error("Delete property failed", err?.response?.data || err);
      Alert.alert("Error", "Failed to delete property");
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.imageWrap}>
        <ImageSlider images={images} />
      </View>

      <View style={styles.info}>
        <Text style={styles.title}>
          {property.name || property.title}
        </Text>

        <Text style={styles.location}>
          📍 {property.location}
        </Text>

        <Text style={styles.price}>
          KES {property.price ? Number(property.price).toLocaleString() : "Not set"}
        </Text>

        <TouchableOpacity style={styles.btn} onPress={onPress}>
          <Text style={styles.btnText}>{buttonText}</Text>
        </TouchableOpacity>

        {isLandlord && (
          <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
            <Text style={styles.deleteText}>Delete Property</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    marginBottom: 18,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
  },

  imageWrap: {
    height: 200,
    backgroundColor: "#f1f5f9",
  },

  info: {
    padding: 16,
  },

  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },

  location: {
    fontSize: 14,
    color: "#64748b",
    marginBottom: 8,
  },

  price: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#16a34a",
    marginBottom: 12,
  },

  btn: {
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
  },

  btnText: {
    color: "#fff",
    fontWeight: "bold",
  },

  deleteBtn: {
    backgroundColor: "#dc2626",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },

  deleteText: {
    color: "#fff",
    fontWeight: "bold",
  },
});