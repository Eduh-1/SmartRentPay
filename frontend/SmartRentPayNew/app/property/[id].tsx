import { Linking, View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import api from "@/src/api/axios";
import { endpoints } from "@/src/api/endpoints"; // ✅ import endpoints
import PropertyMap from "@/src/components/PropertyMap";
import ImageSlider from "@/src/components/imageslider";
import { Video, ResizeMode } from "expo-av";
import { useAuth } from "@/src/api/authcontext";

type PropertyImage = {
  id: number;
  image: string;
};

export default function PropertyDetails() {
  const { user } = useAuth();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [property, setProperty] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  // ❌ Remove redundant userRole - use user?.role directly
  const unit = property?.units?.find((u: any) => u.is_occupied === false);
  console.log("AVAILABLE UNIT:", unit);

  useEffect(() => {
    if (!user || !id) return;
    fetchProperty();
  }, [id, user]);

  const fetchProperty = async () => {
    try {
      // ✅ FIX: use endpoints.properties.detail
      const res = await api.get(endpoints.properties.detail(parseInt(id)));
      setProperty(res.data);
    } catch (err) {
      console.error("Failed to load property", err);
    } finally {
      setLoading(false);
    }
  };

  const callLandlord = () => {
    if (!property?.landlord_phone) return;
    Linking.openURL(`tel:${property.landlord_phone}`);
  };

  // Delete image
  const deleteImage = async (imageId: number) => {
    try {
      // ✅ FIX: build URL correctly (assuming your backend supports this pattern)
      // If your viewset has a custom action like /properties/properties/<id>/delete_image/<image_id>/
      await api.delete(`${endpoints.properties.detail(property.id)}delete_image/${imageId}/`);
      fetchProperty();
    } catch (err) {
      console.error("Delete image failed", err);
    }
  };

  // Delete video
  const deleteVideo = async (videoId: number) => {
    try {
      await api.delete(`${endpoints.properties.detail(property.id)}delete_video/${videoId}/`);
      fetchProperty();
    } catch (err) {
      console.error("Delete video failed", err);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <Text>Loading property...</Text>
      </View>
    );
  }

  if (!property) {
    return (
      <View style={styles.center}>
        <Text>Property not found.</Text>
      </View>
    );
  }

  const images: PropertyImage[] = property.images ?? [];
  const videos = property.videos ?? [];

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* IMAGE GALLERY */}
          {images.length > 0 ? (
            images.map((img: PropertyImage, index: number) => (
              <View key={img.id} style={{ marginBottom: 12 }}>
                {index === 0 ? (
                  <View style={styles.heroWrap}>
                    <ImageSlider images={[img]} />
                    <View style={styles.topButtons}>
                      <TouchableOpacity
                        style={styles.iconBtn}
                        onPress={() => router.back()}
                      >
                        <Text style={styles.iconText}>←</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.iconBtn}>
                        <Text style={styles.iconText}>⤴</Text>
                      </TouchableOpacity>
                    </View>
                    <View style={styles.heroOverlay}>
                      <Text style={styles.heroTitle}>{property.name}</Text>
                      <Text style={styles.heroPrice}>
                        KES {property.price} / month
                      </Text>
                    </View>
                  </View>
                ) : (
                  <ImageSlider images={[img]} />
                )}
                {user?.role === "landlord" && (
                  <TouchableOpacity
                    onPress={() => deleteImage(img.id)}
                    style={styles.deleteBtn}
                  >
                    <Text style={{ color: "#fff" }}>Delete Image</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))
          ) : (
            <View style={styles.placeholder}>
              <Text style={{ color: "#999" }}>No images uploaded</Text>
            </View>
          )}

          {/* VIDEO GALLERY */}
          {videos.length > 0 && (
            <View style={{ marginTop: 20 }}>
              <Text style={styles.sectionTitle}>Videos</Text>
              {videos.map((v: any) => (
                <View key={v.id} style={{ marginBottom: 16 }}>
                  <Video
                    source={{ uri: v.video }}
                    useNativeControls
                    resizeMode={ResizeMode.CONTAIN}
                    style={styles.video}
                  />
                  {user?.role === "landlord" && (
                    <TouchableOpacity
                      onPress={() => deleteVideo(v.id)}
                      style={styles.deleteBtn}
                    >
                      <Text style={{ color: "#fff" }}>Delete Video</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </View>
          )}

          {/* LANDLORD MEDIA UPLOAD */}
          {user?.role === "landlord" && (
            <TouchableOpacity
              style={styles.uploadBtn}
              onPress={() =>
                router.push(`/(landlord)/upload-media?id=${property.id}` as any)
              }
            >
              <Text style={styles.uploadText}>+ Upload Images / Video</Text>
            </TouchableOpacity>
          )}

          {/* PROPERTY INFO */}
          <View style={styles.card}>
            <Text style={styles.title}>{property.name}</Text>
            <Text style={styles.priceTag}>
              KES {property.price ? Number(property.price).toLocaleString() : "Contact landlord"}
            </Text>
            <Text style={styles.location}>
              {property.location || "Location not provided"}
            </Text>
            <Text style={styles.description}>
              {property.description || "No description provided"}
            </Text>
          </View>

          {/* MAP */}
          <PropertyMap property={property} />

          {/* CONTACT LANDLORD */}
          <View style={styles.contactCard}>
            <Text style={styles.contactTitle}>Contact Landlord</Text>
            <Text style={styles.contactName}>
              {property.landlord_name || "Not provided"}
            </Text>
            {property.landlord_phone && (
              <TouchableOpacity onPress={callLandlord}>
                <Text style={styles.contactPhone}>📞 Call Landlord</Text>
                <Text style={{ color: "#64748b" }}>{property.landlord_phone}</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>

      {/* BOTTOM ACTION BAR */}
      <View style={styles.bottomBar}>
        {user?.role === "tenant" && (
          <TouchableOpacity
            style={styles.bottomButton}
            onPress={() => {
              if (!unit) {
                alert("No available units for this property");
                return;
              }
              router.push(
                `/payments/pay?propertyId=${property.id}&unitId=${unit.id}&amount=${property.price}&name=${property.name}`
              );
            }}
          >
            <Text style={styles.bottomButtonText}>💳 Pay Rent</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.bottomButton, { backgroundColor: "#16a34a" }]}
          onPress={() => router.push(`/property/reviews?id=${property.id}` as any)}
        >
          <Text style={styles.bottomButtonText}>⭐ Reviews</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  content: { padding: 16 },
  heroWrap: { position: "relative", height: 260, borderRadius: 16, overflow: "hidden" },
  heroOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  heroTitle: { color: "#fff", fontSize: 22, fontWeight: "bold" },
  heroPrice: { color: "#fff", marginTop: 4, fontWeight: "600" },
  topButtons: {
    position: "absolute",
    top: 40,
    left: 12,
    right: 12,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  iconBtn: {
    backgroundColor: "rgba(0,0,0,0.45)",
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  iconText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    marginTop: 14,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  title: { fontSize: 22, fontWeight: "bold", color: "#0f172a" },
  priceTag: { fontSize: 18, fontWeight: "700", color: "#16a34a", marginTop: 4, marginBottom: 10 },
  location: { color: "#6b7280", marginVertical: 6 },
  description: { fontSize: 15, lineHeight: 22 },
  sectionTitle: { marginTop: 26, marginBottom: 6, fontWeight: "bold", fontSize: 16 },
  video: { width: "100%", height: 220, borderRadius: 12, marginTop: 10 },
  placeholder: {
    height: 200,
    borderRadius: 12,
    backgroundColor: "#f2f2f2",
    justifyContent: "center",
    alignItems: "center",
  },
  uploadBtn: { marginBottom: 16, padding: 12, borderRadius: 8, backgroundColor: "#2563eb", alignItems: "center" },
  uploadText: { color: "#fff", fontWeight: "600" },
  deleteBtn: { backgroundColor: "#dc2626", padding: 8, borderRadius: 6, marginTop: 6, alignItems: "center" },
  contactCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  contactTitle: { fontWeight: "bold", marginBottom: 6 },
  contactName: { fontSize: 16, marginBottom: 4 },
  contactPhone: { color: "#2563eb", fontWeight: "600" },
  bottomBar: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 20,
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 16,
    flexDirection: "row",
    gap: 10,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 10,
  },
  bottomButton: { flex: 1, backgroundColor: "#2563eb", padding: 14, borderRadius: 12, alignItems: "center" },
  bottomButtonText: { color: "#fff", fontWeight: "bold" },
});