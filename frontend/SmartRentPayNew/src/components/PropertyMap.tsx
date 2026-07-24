import { TouchableOpacity, Text, Linking, View } from "react-native";

export default function PropertyMap({ property }: any) {
  if (!property?.latitude || !property?.longitude) return null;

  const openMap = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${property.latitude},${property.longitude}`;
    Linking.openURL(url);
  };

  return (
    <View style={{ marginTop: 16 }}>
      <TouchableOpacity
        style={{
          padding: 14,
          borderRadius: 10,
          backgroundColor: "#2563eb",
          alignItems: "center",
        }}
        onPress={openMap}
      >
        <Text style={{ color: "#fff", fontWeight: "bold" }}>
          Open Location in Google Maps
        </Text>
      </TouchableOpacity>
    </View>
  );
}