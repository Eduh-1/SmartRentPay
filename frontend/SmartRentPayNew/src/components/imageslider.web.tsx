import React, { useState } from "react";
import {
  View,
  Image,
  FlatList,
  Dimensions,
  StyleSheet,
} from "react-native";

const { width } = Dimensions.get("window");

interface Props {
  images: any[];
}

export default function ImageSliderWeb({ images }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);

  // Normalize images (handles string URLs OR objects)
  const normalized = images.map((img: any, index: number) => {
    if (typeof img === "string") {
      return { id: index.toString(), image: img };
    }
    return {
      id: (img.id ?? index).toString(),
      image: img.image ?? img.url ?? "",
    };
  });

  return (
    <View>
      <FlatList
        data={normalized}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(
            e.nativeEvent.contentOffset.x / (width - 32)
          );
          setActiveIndex(index);
        }}
        renderItem={({ item }) => (
          <Image source={{ uri: item.image }} style={styles.image} />
        )}
      />

      {normalized.length > 1 && (
        <View style={styles.dotsContainer}>
          {normalized.map((_, index) => (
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