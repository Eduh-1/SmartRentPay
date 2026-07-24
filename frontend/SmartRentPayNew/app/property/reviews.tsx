import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import api from "@/src/api/axios";

export default function PropertyReviews() {

  const { id } = useLocalSearchParams<{ id: string }>();

  const [reviews, setReviews] = useState<any[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const loadReviews = async () => {
    try {
      const res = await api.get(`/reviews/${id}/reviews/`);
      setReviews(res.data);
    } catch (err) {
      console.log("Failed to load reviews", err);
    }
  };

  const submitReview = async () => {

    if (!comment.trim()) return;

    try {

      await api.post(`/reviews/${id}/reviews/`, {
        rating,
        comment,
      });

      setComment("");
      setRating(5);
      loadReviews();

    } catch (err) {
      console.log("Submit failed", err);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const renderStars = () => {

    const stars = [];

    for (let i = 1; i <= 5; i++) {

      stars.push(
        <TouchableOpacity key={i} onPress={() => setRating(i)}>
          <Text style={styles.star}>
            {i <= rating ? "⭐" : "☆"}
          </Text>
        </TouchableOpacity>
      );
    }

    return <View style={styles.starRow}>{stars}</View>;
  };

  return (
    <View style={styles.container}>

      <Text style={styles.title}>Property Reviews</Text>

      <FlatList
        data={reviews}
        keyExtractor={(item: any) => item.id.toString()}
        renderItem={({ item }: any) => (
          <View style={styles.reviewCard}>
            <Text style={styles.reviewRating}>
              {"⭐".repeat(item.rating)}
            </Text>
            <Text style={styles.reviewComment}>{item.comment}</Text>
          </View>
        )}
      />

      <View style={styles.form}>

        <Text style={styles.label}>Your Rating</Text>

        {renderStars()}

        <TextInput
          placeholder="Write a comment..."
          value={comment}
          onChangeText={setComment}
          style={styles.input}
          multiline
        />

        <TouchableOpacity style={styles.btn} onPress={submitReview}>
          <Text style={styles.btnText}>Submit Review</Text>
        </TouchableOpacity>

      </View>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f8fafc",
  },

  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 12,
  },

  reviewCard: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
  },

  reviewRating: {
    fontSize: 16,
    marginBottom: 4,
  },

  reviewComment: {
    color: "#374151",
  },

  form: {
    marginTop: 20,
  },

  label: {
    fontWeight: "bold",
    marginBottom: 6,
  },

  starRow: {
    flexDirection: "row",
    marginBottom: 10,
  },

  star: {
    fontSize: 26,
    marginRight: 6,
  },

  input: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 10,
    padding: 12,
    backgroundColor: "#fff",
  },

  btn: {
    backgroundColor: "#16a34a",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },

  btnText: {
    color: "#fff",
    fontWeight: "bold",
  },

});