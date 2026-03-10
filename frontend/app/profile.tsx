import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAppContext } from "@/context/AppContext";
import { PALETTE } from "@/utils/constants";

export default function ProfileScreen() {
  const { user, register, login, logout, setGuestUser } = useAppContext();
  const navigation = useNavigation();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigateBackSafely = () => {
    if (navigation.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/");
  };

  const submit = async () => {
    setError("");
    setLoading(true);
    try {
      if (mode === "register") {
        await register(name.trim(), email.trim(), password);
      } else {
        await login(email.trim(), password);
      }
      navigateBackSafely();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to continue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.safeArea}
        behavior={Platform.select({ ios: "padding", android: undefined })}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.topRow}>
            <Pressable style={styles.iconBtn} onPress={navigateBackSafely} testID="profile-back-button">
              <Ionicons name="arrow-back" size={20} color={PALETTE.text} />
            </Pressable>
            <Text style={styles.title}>Profile</Text>
            <View style={styles.spacer} />
          </View>

          {user ? (
            <View style={styles.card}>
              <Text style={styles.name}>{user.name}</Text>
              <Text style={styles.meta}>{user.email}</Text>
              <Text style={styles.meta}>
                {user.isGuest ? "Guest account" : "Registered account"}
              </Text>

              <Pressable style={styles.primaryBtn} onPress={() => router.push("/")} testID="profile-home-button">
                <Text style={styles.primaryBtnText}>Back to Home</Text>
              </Pressable>
              <Pressable style={styles.secondaryBtn} onPress={logout} testID="profile-logout-button">
                <Text style={styles.secondaryBtnText}>Log Out</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.card}>
              <View style={styles.segmentRow}>
                <Pressable
                  style={[styles.segmentBtn, mode === "login" && styles.segmentBtnActive]}
                  onPress={() => setMode("login")}
                  testID="profile-mode-login"
                >
                  <Text style={styles.segmentText}>Login</Text>
                </Pressable>
                <Pressable
                  style={[styles.segmentBtn, mode === "register" && styles.segmentBtnActive]}
                  onPress={() => setMode("register")}
                  testID="profile-mode-register"
                >
                  <Text style={styles.segmentText}>Register</Text>
                </Pressable>
              </View>

              {mode === "register" && (
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Full name"
                  placeholderTextColor={PALETTE.mutedText}
                  style={styles.input}
                  testID="profile-name-input"
                />
              )}
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Email"
                keyboardType="email-address"
                autoCapitalize="none"
                placeholderTextColor={PALETTE.mutedText}
                style={styles.input}
                testID="profile-email-input"
              />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Password"
                secureTextEntry
                placeholderTextColor={PALETTE.mutedText}
                style={styles.input}
                testID="profile-password-input"
              />

              {!!error && (
                <Text style={styles.errorText} testID="profile-error-text">
                  {error}
                </Text>
              )}

              <Pressable
                style={styles.primaryBtn}
                onPress={submit}
                disabled={loading}
                testID="profile-submit-button"
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" testID="profile-loading-indicator" />
                ) : (
                  <Text style={styles.primaryBtnText}>
                    {mode === "register" ? "Create Account" : "Sign In"}
                  </Text>
                )}
              </Pressable>

              <Pressable
                style={styles.secondaryBtn}
                onPress={() => {
                  setGuestUser("Guest User");
                  navigateBackSafely();
                }}
                testID="profile-guest-button"
              >
                <Text style={styles.secondaryBtnText}>Continue as Guest</Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: PALETTE.background,
  },
  content: {
    padding: 16,
    gap: 14,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: PALETTE.border,
    backgroundColor: PALETTE.card,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    color: PALETTE.text,
    fontFamily: "DMSerifDisplay_400Regular",
  },
  spacer: {
    width: 44,
  },
  card: {
    backgroundColor: PALETTE.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: PALETTE.border,
    padding: 14,
    gap: 10,
  },
  name: {
    fontSize: 22,
    color: PALETTE.text,
    fontFamily: "Manrope_800ExtraBold",
  },
  meta: {
    color: PALETTE.mutedText,
    fontSize: 14,
  },
  segmentRow: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: PALETTE.border,
    borderRadius: 999,
    overflow: "hidden",
  },
  segmentBtn: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: PALETTE.card,
  },
  segmentBtnActive: {
    backgroundColor: PALETTE.primarySoft,
  },
  segmentText: {
    fontWeight: "700",
    color: PALETTE.text,
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: PALETTE.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    color: PALETTE.text,
    fontSize: 14,
  },
  errorText: {
    color: PALETTE.danger,
    fontSize: 13,
  },
  primaryBtn: {
    minHeight: 48,
    borderRadius: 999,
    backgroundColor: PALETTE.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 15,
  },
  secondaryBtn: {
    minHeight: 48,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: PALETTE.border,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: {
    color: PALETTE.text,
    fontWeight: "700",
  },
});
