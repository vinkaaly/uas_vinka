import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";
import { useAuth } from "./_layout";

export default function LoginScreen() {
  const [nim, setNim] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [shakeAnimation] = useState(new Animated.Value(0));
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();
  const { setIsLoggedIn } = useAuth();

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnimation, {
        toValue: 10,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: -10,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: 10,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: 0,
        duration: 80,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const showError = (msg: string) => {
    setErrorMessage(msg);
    shake();
    setTimeout(() => setErrorMessage(""), 2500);
  };

  const handleLogin = async () => {
    if (!nim || !password) {
      showError("NIM dan password wajib diisi");
      return;
    }

    setIsLoading(true);

    try {
      // cari user berdasarkan NIM
      const userRef = doc(db, "users", nim);
      const snap = await getDoc(userRef);

      if (!snap.exists()) {
        showError("NIM tidak ditemukan");
        return;
      }

      const userData = snap.data();

      if (!userData.email) {
        showError("Email tidak ditemukan dalam data akun");
        return;
      }

      const email = String(userData.email).trim().toLowerCase();

      await signInWithEmailAndPassword(auth, email, password);

      setIsLoggedIn(true);
      Alert.alert("Sukses", "Login berhasil!");

      router.replace("/(tabs)/dashboard"); // << FIX ROUTING

    } catch (e: any) {
      if (e.code === "auth/wrong-password") showError("Password salah");
      else if (e.code === "auth/user-not-found") showError("Akun tidak valid");
      else if (e.code === "auth/too-many-requests") showError("Terlalu banyak percobaan");
      else showError("Login gagal");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Ionicons name="school" size={55} color="#007bff" />
          <Text style={styles.title}>Login KHS Mahasiswa</Text>
        </View>

        {errorMessage ? (
          <Animated.View
            style={[
              styles.errorContainer,
              { transform: [{ translateX: shakeAnimation }] },
            ]}
          >
            <Ionicons name="warning" size={18} color="#b71c1c" />
            <Text style={styles.errorText}>{errorMessage}</Text>
          </Animated.View>
        ) : null}

        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Masukkan NIM"
            value={nim}
            onChangeText={setNim}
            keyboardType="numeric"
          />

          <TextInput
            style={styles.input}
            placeholder="Masukkan Password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity
            style={[styles.button, isLoading && styles.disabled]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? "Memproses..." : "Login"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push("/register")}>
            <Text style={styles.linkText}>Belum punya akun? Daftar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

/* ===== STYLE ===== */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#eef4ff" },
  content: { flex: 1, justifyContent: "center", padding: 22 },

  header: { alignItems: "center", marginBottom: 25 },
  title: { fontSize: 23, fontWeight: "bold", color: "#007bff", marginTop: 10 },

  form: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 25,
    elevation: 8,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 14,
    fontSize: 16,
  },

  button: {
    backgroundColor: "#007bff",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  disabled: { opacity: 0.6 },

  buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },

  linkText: {
    textAlign: "center",
    marginTop: 15,
    color: "#007bff",
    fontWeight: "500",
  },

  errorContainer: {
    backgroundColor: "#ffcdd2",
    padding: 10,
    borderRadius: 8,
    marginBottom: 13,
    flexDirection: "row",
    alignItems: "center",
  },
  errorText: {
    color: "#b71c1c",
    marginLeft: 6,
    fontWeight: "500",
  },
});
