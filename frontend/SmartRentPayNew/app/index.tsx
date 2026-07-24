import { Redirect } from "expo-router";
import { useAuth } from "@/src/api/authcontext";
import { View, ActivityIndicator } from "react-native";

export default function Index() {
  const { user, loading } = useAuth();

  // loading state
  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // no user → auth flow
  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  // role guard (safe fallback)
  switch (user.role) {
    case "tenant":
      return <Redirect href={"/(tenant)/dashboard"}/>;

    case "landlord":
      return <Redirect href="/(landlord)/home" />;

    default:
      // fallback prevents blank screen bugs
      return <Redirect href="/(auth)/login" />;
  }
}