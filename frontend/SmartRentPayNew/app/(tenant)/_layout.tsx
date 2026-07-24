import { Stack, Redirect } from "expo-router";
import { useAuth } from "@/src/api/authcontext";

export default function TenantLayout() {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (!user || user.role !== "tenant") {
    return <Redirect href="/login" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}