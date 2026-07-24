import { Stack } from "expo-router";
import { AuthProvider } from "@/src/api/authcontext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </AuthProvider>
  );
}
