import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";

import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import api from "@/src/api/axios";
import { endpoints } from "@/src/api/endpoints"; // ✅ import
import { useLocalSearchParams } from "expo-router";
import { Video, ResizeMode } from "expo-av";

export default function UploadMedia() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [images, setImages] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);

  const askPermission = async () => {
    const res = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!res.granted) {
      Alert.alert("Permission required", "Allow gallery access to upload media.");
      return false;
    }
    return true;
  };

  const pickImages = async () => {
    if (!(await askPermission())) return;
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsMultipleSelection: true,
    });
    if (!res.canceled) {
      setImages(res.assets);
    }
  };

  const pickVideos = async () => {
    if (!(await askPermission())) return;
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      quality: 0.8,
    });
    if (!res.canceled) {
      setVideos(res.assets);
    }
  };

  const uploadImages = async () => {
    if (!images.length) {
      return Alert.alert("Pick images first");
    }
    try {
      setUploading(true);
      const propertyId = Array.isArray(id) ? id[0] : id;

      // Use endpoints.properties.detail to get base URL: /api/properties/properties/{id}/
      const baseUrl = endpoints.properties.detail(propertyId);
      // Append the custom action
      const uploadUrl = `${baseUrl}upload_image/`;

      for (const img of images) {
        const localUri = img.uri;
        const filename = img.fileName || localUri.split("/").pop() || `photo_${Date.now()}.jpg`;

        const formData = new FormData();
        formData.append("image", {
          uri: localUri,
          name: filename,
          type: "image/jpeg",
        } as any);

        // Use api instance – it automatically adds auth header and baseURL
        await api.post(uploadUrl, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      Alert.alert("Success", "Images uploaded successfully");
      setImages([]);
    } catch (err: any) {
      console.error("Image upload failed", err);
      Alert.alert("Error", err?.message || "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const uploadVideos = async () => {
    if (!videos.length) {
      return Alert.alert("Pick a video first");
    }
    try {
      setUploading(true);
      const propertyId = Array.isArray(id) ? id[0] : id;
      const baseUrl = endpoints.properties.detail(propertyId);
      const uploadUrl = `${baseUrl}upload_video/`;

      for (const vid of videos) {
        const localUri = vid.uri;
        const filename = vid.fileName || localUri.split("/").pop() || `video_${Date.now()}.mp4`;

        const formData = new FormData();
        formData.append("video", {
          uri: localUri,
          name: filename,
          type: "video/mp4",
        } as any);

        await api.post(uploadUrl, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      Alert.alert("Success", "Video uploaded successfully");
      setVideos([]);
    } catch (err: any) {
      console.error("Video upload failed", err);
      Alert.alert("Error", err?.message || "Video upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Upload Property Media</Text>
        <Text style={styles.subtitle}>
          Add images and videos to make your property listing more attractive.
        </Text>
      </View>

      {/* IMAGE SECTION */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Property Images</Text>
        <TouchableOpacity style={styles.pickBtn} onPress={pickImages}>
          <Text style={styles.btnText}>Select Images</Text>
        </TouchableOpacity>
        <View style={styles.grid}>
          {images.map((img, i) => (
            <Image key={i} source={{ uri: img.uri }} style={styles.imagePreview} />
          ))}
        </View>
        {images.length > 0 && (
          <TouchableOpacity style={styles.uploadBtn} onPress={uploadImages}>
            {uploading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Upload Images</Text>}
          </TouchableOpacity>
        )}
      </View>

      {/* VIDEO SECTION */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Property Video</Text>
        <TouchableOpacity style={styles.pickBtn} onPress={pickVideos}>
          <Text style={styles.btnText}>Select Video</Text>
        </TouchableOpacity>
        {videos.map((vid, i) => (
          <Video
            key={i}
            source={{ uri: vid.uri }}
            useNativeControls
            resizeMode={ResizeMode.CONTAIN}
            style={styles.videoPreview}
          />
        ))}
        {videos.length > 0 && (
          <TouchableOpacity style={styles.uploadBtn} onPress={uploadVideos}>
            {uploading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Upload Video</Text>}
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f8fafc" },
  header: { marginBottom: 20 },
  title: { fontSize: 24, fontWeight: "bold", color: "#0f172a" },
  subtitle: { marginTop: 4, color: "#64748b" },
  card: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: { fontWeight: "bold", marginBottom: 12, fontSize: 16, color: "#0f172a" },
  pickBtn: { backgroundColor: "#2563eb", padding: 14, borderRadius: 10, alignItems: "center", marginBottom: 12 },
  uploadBtn: { backgroundColor: "#16a34a", padding: 14, borderRadius: 10, alignItems: "center", marginTop: 14 },
  btnText: { color: "#fff", fontWeight: "bold" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  imagePreview: { width: "48%", height: 120, borderRadius: 10 },
  videoPreview: { width: "100%", height: 200, borderRadius: 12, marginTop: 10 },
});