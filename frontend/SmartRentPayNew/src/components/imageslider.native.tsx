import React, { useState } from "react";
import {
  View,
  Image,
  FlatList,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import ImageViewing from "react-native-image-viewing";

const { width } = Dimensions.get("window");

interface ImageItem {
  id: number;
  image: string;
  is_cover?: boolean;
}

interface Props {
  images: ImageItem[];
}

export default function ImageSlider({ images }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewerVisible, setViewerVisible] = useState(false);

  // normalize images (handle strings OR objects)
const normalizedImages = images.map((img: any, index: number) => {
  if (typeof img === "string") {
    return { id: index, image: img, is_cover: index === 0 };
  }
  return img;
});

// ensure cover first
const sortedImages = [...normalizedImages].sort((a, b) =>
  b.is_cover ? 1 : -1
);

const imageUrls = sortedImages.map(img => ({ uri: img.image }));

  return (
    <View>
      <FlatList
        data={sortedImages}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item, index) => index.toString()}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(
            e.nativeEvent.contentOffset.x / (width - 32)
          );
          setActiveIndex(index);
        }}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => setViewerVisible(true)}>
            <Image source={{ uri: item.image }} style={styles.image} />
          </TouchableOpacity>
        )}
      />

      {sortedImages.length > 1 && (
        <View style={styles.dotsContainer}>
          {sortedImages.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === activeIndex && styles.activeDot,
              ]}
            />
          ))}
        </View>
      )}

      {/* Fullscreen viewer only exists on native */}
      <ImageViewing
        images={imageUrls}
        imageIndex={activeIndex}
        visible={viewerVisible}
        onRequestClose={() => setViewerVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    width: width - 32,
    height: 220,
    borderRadius: 16,
    marginRight: 10,
  },
  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 10,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#ccc",
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: "#2563eb",
    width: 8,
    height: 8,
  },
});