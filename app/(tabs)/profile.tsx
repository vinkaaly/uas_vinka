import React, { useEffect, useState, useRef, useCallback, memo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { auth, db } from "../../firebaseConfig";
import {
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  doc,
} from "firebase/firestore";
import { updatePassword } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "./_layout"; // 🔥 DARK MODE CONTEXT

// ================= TYPES =================
type FormField = 'nama' | 'nim' | 'jurusan' | 'semester' | 'email' | 'telp' | 'alamat' | 'foto';

interface ProfileItemProps {
  icon: any;
  label: string;
  value: string;
  field?: FormField;
  isEdit: boolean;
  onChange: (field: FormField, value: string) => void;
  darkMode: boolean; // 🔥 Tambah prop darkMode
}

// ================= MEMOIZED ITEM COMPONENT =================
const ProfileItem = memo(({ 
  icon, 
  label, 
  value, 
  field, 
  isEdit, 
  onChange,
  darkMode // 🔥 Terima prop darkMode
}: ProfileItemProps) => {
  const textInputRef = useRef<TextInput>(null);
  
  const theme = {
    textPrimary: darkMode ? "#ffffff" : "#333333",
    textSecondary: darkMode ? "#b0b0b0" : "#777777",
    border: darkMode ? "#444444" : "#dddddd",
    background: darkMode ? "#2d2d2d" : "#f9f9f9",
    iconColor: darkMode ? "#64B5F6" : "#4A90E2",
  };

  const handleFocus = () => {
    setTimeout(() => {
      textInputRef.current?.focus();
    }, 100);
  };

  const handleChangeText = (v: string) => {
    if (field) {
      onChange(field, v);
    }
  };

  return (
    <View style={styles.item}>
      <Ionicons name={icon} size={22} color={theme.iconColor} />
      <View style={{ marginLeft: 15, flex: 1 }}>
        <Text style={[styles.label, { color: theme.textSecondary }]}>
          {label}
        </Text>
        {isEdit && field ? (
          <TouchableOpacity 
            activeOpacity={1} 
            onPress={handleFocus}
            style={{ flex: 1 }}
          >
            <TextInput
              ref={textInputRef}
              value={value}
              onChangeText={handleChangeText}
              style={[
                styles.input, 
                { 
                  borderColor: theme.border,
                  backgroundColor: theme.background,
                  color: theme.textPrimary
                }
              ]}
              placeholder={`Masukkan ${label.toLowerCase()}`}
              placeholderTextColor={darkMode ? "#808080" : "#999"}
              multiline={field === 'alamat'}
              numberOfLines={field === 'alamat' ? 3 : 1}
            />
          </TouchableOpacity>
        ) : (
          <Text style={[styles.value, { color: theme.textPrimary }]}>
            {value || "-"}
          </Text>
        )}
      </View>
    </View>
  );
});

export default function ProfileScreen() {
  const user = auth.currentUser;
  const cameraRef = useRef<CameraView | null>(null);
  const { darkMode } = useAuth(); // 🔥 Ambil darkMode dari context

  const [permission, requestPermission] = useCameraPermissions();
  const [showCamera, setShowCamera] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isEdit, setIsEdit] = useState(false);
  const [docId, setDocId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");

  const [form, setForm] = useState({
    nama: "",
    nim: "",
    jurusan: "",
    semester: "",
    email: "",
    telp: "",
    alamat: "",
    foto: "",
  });

  // 🔥 Theme colors berdasarkan darkMode
  const theme = {
    light: {
      background: "#f4f6f8",
      cardBackground: "#ffffff",
      headerBackground: "#ffffff",
      textPrimary: "#333333",
      textSecondary: "#777777",
      textTertiary: "#999999",
      border: "#e2e8f0",
      shadow: "#000000",
      primary: "#4A90E2",
      success: "#28a745",
      warning: "#ffc107",
      danger: "#dc3545",
      avatarBorder: "#4A90E2",
      buttonBg: "#28a745",
      buttonText: "#ffffff",
      cameraBg: "#1e1e1e",
      modalBg: "#ffffff",
      inputBg: "#f9f9f9",
      photoBtnBg: "#4A90E2",
      passwordBtnBg: "#f0f8ff",
    },
    dark: {
      background: "#121212",
      cardBackground: "#1e1e1e",
      headerBackground: "#1e1e1e",
      textPrimary: "#ffffff",
      textSecondary: "#b0b0b0",
      textTertiary: "#808080",
      border: "#2d2d2d",
      shadow: "#000000",
      primary: "#64B5F6",
      success: "#4CAF50",
      warning: "#FFB74D",
      danger: "#E57373",
      avatarBorder: "#64B5F6",
      buttonBg: "#2E7D32",
      buttonText: "#ffffff",
      cameraBg: "#000000",
      modalBg: "#252525",
      inputBg: "#2d2d2d",
      photoBtnBg: "#1976D2",
      passwordBtnBg: "#1E3A5F",
    }
  };

  const colors = darkMode ? theme.dark : theme.light;

  // ================= HANDLE INPUT CHANGE =================
  const handleInputChange = useCallback((field: FormField, value: string) => {
    setForm(prev => ({
      ...prev,
      [field]: value
    }));
  }, []);

  // ================= LOAD PROFILE =================
  useEffect(() => {
    const loadProfile = async () => {
      if (!user?.email || !user?.uid) return;
      setLoading(true);

      try {
        let parsedProfile = null;
        
        const storedProfile = await AsyncStorage.getItem(`profile_${user.uid}`);
        if (storedProfile) {
          parsedProfile = JSON.parse(storedProfile);
          setForm(parsedProfile);
        }

        const q = query(
          collection(db, "users"),
          where("email", "==", user.email)
        );
        const snap = await getDocs(q);

        if (!snap.empty) {
          const d = snap.docs[0];
          setDocId(d.id);
          const firestoreData = d.data() as any;
          
          const mergedData = {
            ...(parsedProfile || {}),
            ...firestoreData,
            foto: parsedProfile?.foto || firestoreData?.foto || ""
          };
          
          setForm(mergedData);
          
          await AsyncStorage.setItem(`profile_${user.uid}`, JSON.stringify(mergedData));
        }
      } catch (error) {
        console.error("Error loading profile:", error);
        Alert.alert("Error", "Gagal memuat profil");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  // ================= CONVERT IMAGE TO BASE64 =================
  const convertImageToBase64 = async (uri: string): Promise<string> => {
    try {
      if (Platform.OS === 'web') {
        const response = await fetch(uri);
        const blob = await response.blob();
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            if (typeof reader.result === 'string') {
              resolve(reader.result);
            } else {
              reject(new Error('Failed to convert image'));
            }
          };
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      } else {
        return uri;
      }
    } catch (error) {
      console.error("Error converting image:", error);
      throw error;
    }
  };

  // ================= HANDLE IMAGE SELECTION =================
  const handleImageSelect = async (source: 'camera' | 'gallery') => {
    try {
      let result;
      
      if (source === 'camera') {
        setShowCamera(true);
        return;
      } else {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permissionResult.granted) {
          Alert.alert("Izin Ditolak", "Izin akses galeri diperlukan");
          return;
        }

        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        });
      }

      if (!result.canceled && result.assets[0].uri) {
        setUploading(true);
        
        try {
          let imageData = result.assets[0].uri;
          
          if (Platform.OS === 'web') {
            imageData = await convertImageToBase64(result.assets[0].uri);
          }
          
          handleInputChange('foto', imageData);
          
          if (user?.uid) {
            await AsyncStorage.setItem(`profile_${user.uid}`, JSON.stringify({
              ...form,
              foto: imageData
            }));
          }
          
          setUploading(false);
          Alert.alert("Berhasil", "Foto profil berhasil diubah");
        } catch (error) {
          console.error("Error processing image:", error);
          setUploading(false);
          Alert.alert("Error", "Gagal memproses gambar");
        }
      }
    } catch (error) {
      console.error("Error selecting image:", error);
      setUploading(false);
      Alert.alert("Error", "Gagal memilih gambar");
    }
  };

  // ================= SAVE PROFILE =================
  const saveProfile = async () => {
    if (!docId || !user?.uid) return;
    
    try {
      setUploading(true);
      
      await AsyncStorage.setItem(`profile_${user.uid}`, JSON.stringify(form));
      
      await updateDoc(doc(db, "users", docId), {
        ...form,
        lastUpdated: new Date().toISOString()
      });
      
      setUploading(false);
      Alert.alert("Berhasil", "Profil berhasil diperbarui");
      setIsEdit(false);
    } catch (error) {
      console.error("Error saving profile:", error);
      setUploading(false);
      Alert.alert("Error", "Gagal menyimpan profil");
    }
  };

  // ================= SAVE PASSWORD =================
  const savePassword = async () => {
    if (newPassword.length < 6 || !user) {
      Alert.alert("Error", "Password minimal 6 karakter");
      return;
    }

    try {
      await updatePassword(user, newPassword);
      Alert.alert("Berhasil", "Password berhasil diubah");
      setNewPassword("");
      setShowPasswordModal(false);
    } catch (error: any) {
      console.error("Error updating password:", error);
      
      if (error.code === 'auth/requires-recent-login') {
        Alert.alert(
          "Error", 
          "Untuk keamanan, silakan login ulang sebelum mengganti password"
        );
      } else {
        Alert.alert("Error", "Gagal mengubah password: " + error.message);
      }
    }
  };

  // ================= CAMERA VIEW =================
  if (showCamera) {
    if (!permission?.granted) {
      return (
        <View style={[styles.loading, { backgroundColor: colors.cameraBg }]}>
          <Text style={{ color: colors.textPrimary }}>Izin kamera diperlukan</Text>
          <TouchableOpacity 
            style={[styles.mainBtn, { backgroundColor: colors.primary }]} 
            onPress={requestPermission}
          >
            <Text style={[styles.mainBtnText, { color: colors.buttonText }]}>
              Izinkan Kamera
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.mainBtn, { backgroundColor: '#6c757d', marginTop: 10 }]}
            onPress={() => setShowCamera(false)}
          >
            <Text style={[styles.mainBtnText, { color: colors.buttonText }]}>
              Kembali
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={{ flex: 1, backgroundColor: colors.cameraBg }}>
        <CameraView
          ref={cameraRef}
          style={{ flex: 1 }}
          facing="front"
        />
        <View style={styles.cameraControls}>
          <TouchableOpacity
            style={[styles.captureBtn, { backgroundColor: '#6c757d' }]}
            onPress={() => setShowCamera(false)}
          >
            <Ionicons name="close" size={24} color="#fff" />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.captureBtn, { backgroundColor: colors.primary }]}
            onPress={async () => {
              if (!cameraRef.current) return;
              try {
                const photo = await cameraRef.current.takePictureAsync({
                  quality: 0.8,
                });
                
                setUploading(true);
                
                let imageData = photo.uri;
                if (Platform.OS === 'web') {
                  imageData = await convertImageToBase64(photo.uri);
                }
                
                handleInputChange('foto', imageData);
                
                if (user?.uid) {
                  await AsyncStorage.setItem(`profile_${user.uid}`, JSON.stringify({
                    ...form,
                    foto: imageData
                  }));
                }
                
                setUploading(false);
                setShowCamera(false);
                Alert.alert("Berhasil", "Foto berhasil diambil");
              } catch (error) {
                console.error("Error taking picture:", error);
                setUploading(false);
                Alert.alert("Error", "Gagal mengambil foto");
              }
            }}
          >
            <View style={[styles.captureInnerCircle, { backgroundColor: '#fff' }]} />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.captureBtn, { backgroundColor: colors.primary }]}
            onPress={() => setShowCamera(false)}
          >
            <Ionicons name="camera" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          Memuat profil...
        </Text>
      </View>
    );
  }

  // ================= GET IMAGE SOURCE =================
  const getImageSource = () => {
    if (!form.foto) {
      return { uri: "https://cdn-icons-png.flaticon.com/512/149/149071.png" };
    }
    
    if (form.foto.startsWith('data:image')) {
      return { uri: form.foto };
    }
    
    if (form.foto.startsWith('file://') || form.foto.startsWith('http')) {
      return { uri: form.foto };
    }
    
    return { uri: "https://cdn-icons-png.flaticon.com/512/149/149071.png" };
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]} 
      keyboardShouldPersistTaps="handled"
    >
      {/* HEADER */}
      <View style={[
        styles.header, 
        { 
          backgroundColor: colors.headerBackground,
          shadowColor: colors.shadow
        }
      ]}>
        <View style={styles.avatarContainer}>
          <Image
            source={getImageSource()}
            style={[styles.avatar, { borderColor: colors.avatarBorder }]}
            onError={() => {
              console.log("Image failed to load, using fallback");
            }}
          />
          {uploading && (
            <View style={styles.uploadingOverlay}>
              <ActivityIndicator size="large" color="#fff" />
              <Text style={styles.uploadingText}>Menyimpan...</Text>
            </View>
          )}
        </View>
        
        <Text style={[styles.name, { color: colors.textPrimary }]}>
          {form.nama || "Belum diatur"}
        </Text>
        <Text style={[styles.sub, { color: colors.textSecondary }]}>
          {form.email || user?.email}
        </Text>

        {isEdit && (
          <View style={styles.photoButtons}>
            <TouchableOpacity
              style={[styles.photoBtn, { backgroundColor: colors.photoBtnBg }]}
              onPress={() => handleImageSelect('camera')}
              disabled={uploading}
            >
              <Ionicons name="camera" size={18} color="#fff" />
              <Text style={styles.photoBtnText}>Kamera</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.photoBtn, { backgroundColor: "#6c757d" }]}
              onPress={() => handleImageSelect('gallery')}
              disabled={uploading}
            >
              <Ionicons name="images" size={18} color="#fff" />
              <Text style={styles.photoBtnText}>Galeri</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* INFO CARD */}
      <View style={[
        styles.card, 
        { 
          backgroundColor: colors.cardBackground,
          shadowColor: colors.shadow
        }
      ]}>
        <ProfileItem 
          icon="person" 
          label="Nama" 
          value={form.nama} 
          field="nama" 
          isEdit={isEdit}
          onChange={handleInputChange}
          darkMode={darkMode} // 🔥 Kirim prop darkMode
        />
        <ProfileItem 
          icon="id-card" 
          label="NIM" 
          value={form.nim} 
          field="nim" 
          isEdit={isEdit}
          onChange={handleInputChange}
          darkMode={darkMode}
        />
        <ProfileItem 
          icon="school" 
          label="Jurusan" 
          value={form.jurusan} 
          field="jurusan" 
          isEdit={isEdit}
          onChange={handleInputChange}
          darkMode={darkMode}
        />
        <ProfileItem 
          icon="calendar" 
          label="Semester" 
          value={form.semester} 
          field="semester" 
          isEdit={isEdit}
          onChange={handleInputChange}
          darkMode={darkMode}
        />
        <ProfileItem 
          icon="call" 
          label="Telepon" 
          value={form.telp} 
          field="telp" 
          isEdit={isEdit}
          onChange={handleInputChange}
          darkMode={darkMode}
        />
        <ProfileItem 
          icon="location" 
          label="Alamat" 
          value={form.alamat} 
          field="alamat" 
          isEdit={isEdit}
          onChange={handleInputChange}
          darkMode={darkMode}
        />

        {isEdit && (
          <TouchableOpacity
            style={[
              styles.passwordBtn, 
              { 
                backgroundColor: colors.passwordBtnBg,
                borderColor: colors.primary
              }
            ]}
            onPress={() => setShowPasswordModal(true)}
          >
            <Ionicons name="key" size={18} color={colors.primary} />
            <Text style={[styles.passwordBtnText, { color: colors.primary }]}>
              Ganti Password
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity
        style={[
          styles.mainBtn, 
          { 
            backgroundColor: colors.buttonBg,
            shadowColor: colors.shadow,
            opacity: uploading ? 0.7 : 1
          }
        ]}
        onPress={isEdit ? saveProfile : () => setIsEdit(true)}
        disabled={uploading}
      >
        {uploading ? (
          <ActivityIndicator color={colors.buttonText} />
        ) : (
          <Text style={[styles.mainBtnText, { color: colors.buttonText }]}>
            {isEdit ? "Simpan Perubahan" : "Edit Profil"}
          </Text>
        )}
      </TouchableOpacity>

      {/* Dark Mode Indicator */}
      <View style={styles.darkModeIndicator}>
        <Text style={[styles.darkModeText, { color: colors.textTertiary }]}>
          Mode: {darkMode ? "🌙 Dark" : "☀️ Light"}
        </Text>
      </View>

      {/* PASSWORD MODAL */}
      <Modal transparent animationType="fade" visible={showPasswordModal}>
        <View style={styles.modalBg}>
          <View style={[styles.modalBox, { backgroundColor: colors.modalBg }]}>
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              Ganti Password
            </Text>
            <TextInput
              secureTextEntry
              placeholder="Password baru (minimal 6 karakter)"
              value={newPassword}
              onChangeText={setNewPassword}
              style={[
                styles.input, 
                { 
                  borderColor: colors.border,
                  backgroundColor: colors.inputBg,
                  color: colors.textPrimary
                }
              ]}
              placeholderTextColor={colors.textSecondary}
              autoCapitalize="none"
              autoFocus={true}
            />
            <View style={styles.modalButtonRow}>
              <TouchableOpacity 
                style={[styles.modalBtn, { 
                  backgroundColor: '#6c757d', 
                  flex: 1, 
                  marginRight: 5 
                }]} 
                onPress={() => setShowPasswordModal(false)}
              >
                <Text style={styles.modalBtnText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[
                  styles.modalBtn, 
                  { 
                    flex: 1, 
                    marginLeft: 5,
                    backgroundColor: colors.buttonBg
                  }
                ]} 
                onPress={savePassword}
              >
                <Text style={styles.modalBtnText}>Simpan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

/* ================= STYLE ================= */

const styles = StyleSheet.create({
  container: { flex: 1 },
  loading: { 
    flex: 1, 
    justifyContent: "center", 
    alignItems: "center",
  },

  loadingText: {
    marginTop: 10,
    fontSize: 14,
  },

  header: {
    alignItems: "center",
    padding: 25,
    paddingTop: 40,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  avatarContainer: {
    position: 'relative',
  },

  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    backgroundColor: '#f0f0f0',
  },

  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },

  uploadingText: {
    color: '#fff',
    marginTop: 5,
    fontSize: 12,
  },

  name: { 
    fontSize: 24, 
    fontWeight: "bold", 
    marginTop: 15,
  },
  sub: { 
    marginTop: 5,
    fontSize: 14
  },

  photoButtons: {
    flexDirection: "row",
    marginTop: 20,
    justifyContent: 'center',
  },

  photoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    marginHorizontal: 5,
  },

  photoBtnText: { 
    color: "#fff", 
    marginLeft: 5,
    fontWeight: '600'
  },

  card: {
    margin: 15,
    padding: 20,
    borderRadius: 20,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },

  item: { 
    flexDirection: "row", 
    marginVertical: 12,
    alignItems: 'center',
    minHeight: 50,
  },

  label: { 
    fontSize: 13,
    marginBottom: 3
  },
  value: { 
    fontSize: 16, 
    fontWeight: "600",
    paddingVertical: 5,
  },

  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginTop: 5,
    fontSize: 16,
    minHeight: 45,
    textAlignVertical: 'center',
  },

  passwordBtn: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },

  passwordBtnText: { 
    fontWeight: "bold",
    marginLeft: 8,
    fontSize: 16
  },

  mainBtn: {
    margin: 15,
    marginTop: 5,
    padding: 16,
    borderRadius: 15,
    alignItems: "center",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },

  mainBtnText: { 
    fontWeight: "bold",
    fontSize: 16
  },

  cameraControls: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 40,
  },

  captureBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  captureInnerCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },

  modalBg: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalBox: {
    width: "85%",
    padding: 25,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: 'center',
  },

  modalButtonRow: {
    flexDirection: 'row',
    marginTop: 20,
  },

  modalBtn: {
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },

  modalBtnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },

  darkModeIndicator: {
    alignItems: 'center',
    paddingVertical: 10,
    marginBottom: 20,
  },

  darkModeText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
});