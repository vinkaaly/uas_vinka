import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ActivityIndicator
} from "react-native";
import { useRouter } from "expo-router";
import { auth, db } from "../../firebaseConfig";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";

export default function RegisterScreen() {
  const [nim, setNim] = useState("");
  const [nama, setNama] = useState("");
  const [jurusan, setJurusan] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const handleRegister = async () => {
    console.log("REGISTER BUTTON PRESSED");

    if (!nim || !nama || !jurusan || !email || !password || !confirmPassword) {
      Alert.alert("Gagal", "Semua field wajib diisi");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Gagal", "Password dan konfirmasi password tidak cocok");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Gagal", "Password minimal 6 karakter");
      return;
    }

    if (!email.includes("@") || !email.includes(".")) {
      Alert.alert("Gagal", "Email tidak valid");
      return;
    }

    setLoading(true);

    try {
      console.log("Creating user...");

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      console.log("Auth success:", userCredential.user.uid);

      await setDoc(doc(db, "users", nim.trim()), {
        uid: userCredential.user.uid,
        nim: nim.trim(),
        nama: nama.trim(),
        jurusan: jurusan.trim(),
        email: email.trim(),
        createdAt: new Date().toISOString(),
      });

      Alert.alert(
        "Sukses", 
        "Registrasi berhasil!\nSilakan login dengan akun Anda.",
        [
          { 
            text: "OK", 
            onPress: () => router.push("/login") 
          }
        ]
      );

    } catch (error: any) {
      console.log("REGISTER ERROR:", error.code, error.message);

      let errorMessage = "Terjadi kesalahan saat registrasi";
      
      switch (error.code) {
        case "auth/email-already-in-use":
          errorMessage = "Email sudah terdaftar";
          break;
        case "auth/invalid-email":
          errorMessage = "Format email tidak valid";
          break;
        case "auth/weak-password":
          errorMessage = "Password terlalu lemah";
          break;
        case "auth/network-request-failed":
          errorMessage = "Koneksi jaringan bermasalah";
          break;
      }

      Alert.alert("Registrasi Gagal", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header Section */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Ionicons name="school" size={48} color="#007bff" />
            </View>
            <Text style={styles.title}>Buat Akun Baru</Text>
            <Text style={styles.subtitle}>
              Daftar untuk mengakses semua fitur aplikasi
            </Text>
          </View>

          {/* Form Section */}
          <View style={styles.formContainer}>
            {/* NIM Field */}
            <View style={styles.inputGroup}>
              <View style={styles.labelContainer}>
                <MaterialIcons name="badge" size={18} color="#495057" />
                <Text style={styles.label}>NIM</Text>
              </View>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Masukkan NIM Anda"
                  value={nim}
                  onChangeText={setNim}
                  keyboardType="numeric"
                />
              </View>
            </View>

            {/* Nama Field */}
            <View style={styles.inputGroup}>
              <View style={styles.labelContainer}>
                <Ionicons name="person-outline" size={18} color="#495057" />
                <Text style={styles.label}>Nama Lengkap</Text>
              </View>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Masukkan nama lengkap"
                  value={nama}
                  onChangeText={setNama}
                />
              </View>
            </View>

            {/* Jurusan Field */}
            <View style={styles.inputGroup}>
              <View style={styles.labelContainer}>
                <Ionicons name="school-outline" size={18} color="#495057" />
                <Text style={styles.label}>Jurusan</Text>
              </View>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Contoh: Teknik Informatika"
                  value={jurusan}
                  onChangeText={setJurusan}
                />
              </View>
            </View>

            {/* Email Field */}
            <View style={styles.inputGroup}>
              <View style={styles.labelContainer}>
                <MaterialIcons name="email" size={18} color="#495057" />
                <Text style={styles.label}>Email</Text>
              </View>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="contoh@email.com"
                  value={email}
                  autoCapitalize="none"
                  onChangeText={setEmail}
                  keyboardType="email-address"
                />
              </View>
            </View>

            {/* Password Field */}
            <View style={styles.inputGroup}>
              <View style={styles.labelContainer}>
                <Ionicons name="lock-closed-outline" size={18} color="#495057" />
                <Text style={styles.label}>Password</Text>
              </View>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Minimal 6 karakter"
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                />
                <TouchableOpacity 
                  style={styles.eyeIcon}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Ionicons 
                    name={showPassword ? "eye-off-outline" : "eye-outline"} 
                    size={22} 
                    color="#6c757d" 
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Confirm Password Field */}
            <View style={styles.inputGroup}>
              <View style={styles.labelContainer}>
                <Ionicons name="lock-closed-outline" size={18} color="#495057" />
                <Text style={styles.label}>Konfirmasi Password</Text>
              </View>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Ulangi password Anda"
                  secureTextEntry={!showConfirmPassword}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                />
                <TouchableOpacity 
                  style={styles.eyeIcon}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  <Ionicons 
                    name={showConfirmPassword ? "eye-off-outline" : "eye-outline"} 
                    size={22} 
                    color="#6c757d" 
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Register Button */}
            <TouchableOpacity 
              style={[styles.button, loading && styles.buttonDisabled]} 
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color="#fff" />
                  <Text style={styles.buttonText}>Mendaftarkan...</Text>
                </View>
              ) : (
                <>
                  <Ionicons name="person-add" size={22} color="#fff" />
                  <Text style={styles.buttonText}>Daftar Sekarang</Text>
                </>
              )}
            </TouchableOpacity>

            {/* Login Link */}
            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>Sudah punya akun? </Text>
              <TouchableOpacity onPress={() => router.push("/login")}>
                <Text style={styles.loginLink}>Masuk di sini</Text>
              </TouchableOpacity>
            </View>

            {/* Terms and Conditions */}
            <View style={styles.termsContainer}>
              <Text style={styles.termsText}>
                Dengan mendaftar, Anda menyetujui 
                <Text style={styles.termsLink}> Syarat & Ketentuan </Text>
                dan 
                <Text style={styles.termsLink}> Kebijakan Privasi</Text>
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
    marginTop: 20,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#e9f4ff",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    elevation: 2,
    shadowColor: "#007bff",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#212529",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#6c757d",
    textAlign: "center",
    lineHeight: 24,
  },
  formContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 24,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: "#e9ecef",
  },
  inputGroup: {
    marginBottom: 20,
  },
  labelContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#495057",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#dee2e6",
    borderRadius: 8,
    backgroundColor: "#f8f9fa",
    overflow: "hidden",
  },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: "#212529",
  },
  eyeIcon: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#007bff",
    paddingVertical: 16,
    borderRadius: 8,
    marginTop: 10,
    marginBottom: 24,
    gap: 10,
    elevation: 2,
    shadowColor: "#007bff",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  buttonDisabled: {
    backgroundColor: "#6c757d",
    opacity: 0.8,
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  loginText: {
    fontSize: 14,
    color: "#6c757d",
  },
  loginLink: {
    fontSize: 14,
    color: "#007bff",
    fontWeight: "600",
  },
  termsContainer: {
    marginTop: 8,
    paddingHorizontal: 10,
  },
  termsText: {
    fontSize: 12,
    color: "#adb5bd",
    textAlign: "center",
    lineHeight: 18,
  },
  termsLink: {
    color: "#007bff",
    fontWeight: "500",
  },
});