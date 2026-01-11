import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  FlatList,
  Image,
  Modal,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { auth } from "../../firebaseConfig";
import { useAuth } from "./_layout";

const { width } = Dimensions.get("window");

interface Tugas {
  id: string;
  name: string;
  pertemuan: string;
  photo?: string;
  completed?: boolean;
}

// Membuat komponen Toast sederhana untuk notifikasi
const CustomToast = ({ 
  message, 
  type = 'info', 
  visible, 
  duration = 3000,
  darkMode = false // 🔥 Tambah prop darkMode
}: { 
  message: string; 
  type?: 'success' | 'error' | 'info';
  visible: boolean;
  duration?: number;
  darkMode?: boolean; // 🔥
}) => {
  const [isVisible, setIsVisible] = useState(visible);

  useEffect(() => {
    setIsVisible(visible);
    if (visible && duration > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [visible, duration]);

  if (!isVisible) return null;

  // 🔥 Theme untuk toast berdasarkan darkMode
  const getStyle = () => {
    const baseStyle = {
      position: 'absolute' as const,
      top: Platform.OS === 'ios' ? 60 : 40,
      left: 20,
      right: 20,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      padding: 15,
      borderRadius: 10,
      zIndex: 1000,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: darkMode ? 0.4 : 0.25,
      shadowRadius: darkMode ? 4 : 3.84,
      elevation: 5,
    };

    switch(type) {
      case 'success': 
        return {
          ...baseStyle,
          backgroundColor: darkMode ? '#2E7D32' : '#4CAF50',
        };
      case 'error': 
        return {
          ...baseStyle,
          backgroundColor: darkMode ? '#C62828' : '#F44336',
        };
      case 'info': 
      default: 
        return {
          ...baseStyle,
          backgroundColor: darkMode ? '#1976D2' : '#2196F3',
        };
    }
  };

  const getIcon = () => {
    switch(type) {
      case 'success': return '✅';
      case 'error': return '❌';
      case 'info': return 'ℹ️';
      default: return 'ℹ️';
    }
  };

  return (
    <View style={getStyle()}>
      <Text style={styles.toastIcon}>{getIcon()}</Text>
      <Text style={styles.toastText}>{message}</Text>
    </View>
  );
};

export default function DashboardScreen() {
  const router = useRouter();
  const user = auth.currentUser;
  const userId = user?.uid;
  const { darkMode } = useAuth(); // 🔥 Ambil darkMode dari context

  const [tugasList, setTugasList] = useState<Tugas[]>([]);
  const [pendingTasksCount, setPendingTasksCount] = useState<number>(0);
  const [completedTasksCount, setCompletedTasksCount] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string>('');
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('info');
  const [showToast, setShowToast] = useState(false);

  const [name, setName] = useState("");
  const [pertemuan, setPertemuan] = useState("");
  const [tempPhoto, setTempPhoto] = useState<string | undefined>();
  const [editingId, setEditingId] = useState<string | null>(null);

  const [modalVisible, setModalVisible] = useState(false);

  // 🔥 Theme colors berdasarkan darkMode
  const theme = {
    light: {
      background: "#F5F7FA",
      cardBackground: "#ffffff",
      headerBackground: "#ffffff",
      textPrimary: "#2D3748",
      textSecondary: "#718096",
      textTertiary: "#A0AEC0",
      border: "#E2E8F0",
      shadow: "#000000",
      primary: "#007bff",
      success: "#4CAF50",
      warning: "#FF9800",
      danger: "#E53E3E",
      buttonBg: "#007bff",
      buttonText: "#ffffff",
      modalBg: "#ffffff",
      inputBg: "#F7FAFC",
      placeholderBg: "#EDF2F7",
      completedBg: "#F0FFF0",
      panelBg: "#ffffff",
      statBg: "#ffffff",
      progressBarBg: "#E2E8F0",
      progressBarFill: "#007bff",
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
      buttonBg: "#1976D2",
      buttonText: "#ffffff",
      modalBg: "#252525",
      inputBg: "#2d2d2d",
      placeholderBg: "#333333",
      completedBg: "#1B3C1F",
      panelBg: "#1e1e1e",
      statBg: "#252525",
      progressBarBg: "#333333",
      progressBarFill: "#64B5F6",
    }
  };

  const colors = darkMode ? theme.dark : theme.light;

  /* ================= NOTIFICATION FUNCTIONS ================= */
  const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    debugLog("NOTIF", `Notifikasi ${type} ditampilkan`, { message });
  };

  const showSuccess = (message: string) => {
    showNotification(message, 'success');
  };

  const showError = (message: string) => {
    showNotification(message, 'error');
  };

  const showInfo = (message: string) => {
    showNotification(message, 'info');
  };

  const showUnfinishedTasksNotification = () => {
    const currentUnfinishedCount = tugasList.filter(t => !t.completed).length;
    
    const messages = [
      `📚 Anda memiliki ${currentUnfinishedCount} tugas yang belum dikerjakan!`,
      `⏰ ${currentUnfinishedCount} tugas masih menunggu penyelesaian Anda!`,
      `📝 Jangan lupa! Masih ada ${currentUnfinishedCount} tugas yang belum selesai.`,
      `🎯 Fokus! ${currentUnfinishedCount} tugas perlu perhatian Anda.`,
      `📋 Pending tasks: ${currentUnfinishedCount}. Yuk selesaikan!`
    ];
    
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    
    const finalMessage = currentUnfinishedCount > 0 
      ? randomMessage
      : "🎉 SELAMAT! Semua tugas sudah selesai! Pertahankan produktivitas Anda!";
    
    showInfo(finalMessage);
    
    debugLog("NOTIF", "Notifikasi tugas ditampilkan", { 
      unfinishedCount: currentUnfinishedCount,
      message: finalMessage
    });
  };

  /* ================= DEBUG FUNCTIONS ================= */
  const debugLog = (type: string, message: string, data?: any) => {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${type}] ${message}`;
    console.log(logMessage);
    if (data) {
      console.log(`[${timestamp}] Data:`, data);
    }
  };

  const debugError = (context: string, error: any) => {
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] [ERROR] [${context}]`, error);
    console.error(`[${timestamp}] Error Message:`, error.message);
    console.error(`[${timestamp}] Error Stack:`, error.stack);
  };

  /* ================= UPDATE TASK COUNTS ================= */
  const updateTaskCounts = (tasks: Tugas[]) => {
    const pendingCount = tasks.filter(t => !t.completed).length;
    const completedCount = tasks.filter(t => t.completed).length;
    setPendingTasksCount(pendingCount);
    setCompletedTasksCount(completedCount);
    debugLog("COUNT", "Update jumlah tugas", { pendingCount, completedCount });
  };

  /* ================= TOGGLE TASK COMPLETION ================= */
  const toggleTaskCompletion = async (id: string) => {
    try {
      if (!userId) {
        showError("User tidak ditemukan. Silakan login kembali.");
        return;
      }

      const updated = tugasList.map(item => {
        if (item.id === id) {
          const newStatus = !item.completed;
          return { ...item, completed: newStatus };
        }
        return item;
      });

      setTugasList(updated);
      updateTaskCounts(updated);
      
      const storageKey = `data_tugas_${userId}`;
      await AsyncStorage.setItem(storageKey, JSON.stringify(updated));

      const taskName = updated.find(t => t.id === id)?.name;
      const status = updated.find(t => t.id === id)?.completed ? "selesai" : "belum selesai";
      showSuccess(`Tugas "${taskName}" ditandai ${status}`);
      
      debugLog("TASK", "Status tugas diubah", { id, status });
    } catch (error) {
      debugError("toggleTaskCompletion", error);
      showError("Gagal mengubah status tugas");
    }
  };

  /* ================= LOAD DATA ================= */
  const loadData = async () => {
    try {
      if (!userId) {
        debugLog("LOAD", "❌ User ID tidak ditemukan, tidak dapat load data");
        return;
      }

      const storageKey = `data_tugas_${userId}`;
      debugLog("LOAD", "Memulai load data dari AsyncStorage", { 
        userId,
        storageKey 
      });
      
      const data = await AsyncStorage.getItem(storageKey);

      debugLog("LOAD", "Data tugas dari AsyncStorage", { 
        rawData: data,
        tugasCount: data ? JSON.parse(data).length : 0,
        userId
      });

      if (data) {
        const parsedData = JSON.parse(data);
        setTugasList(parsedData);
        
        const pendingCount = parsedData.filter((t: Tugas) => !t.completed).length;
        const completedCount = parsedData.filter((t: Tugas) => t.completed).length;
        setPendingTasksCount(pendingCount);
        setCompletedTasksCount(completedCount);
        
        debugLog("LOAD", "✅ Data tugas berhasil dimuat", { 
          count: parsedData.length,
          userId,
          items: parsedData.map((item: Tugas) => ({ id: item.id, name: item.name }))
        });
      } else {
        debugLog("LOAD", "❌ Tidak ada data tugas ditemukan untuk user", { userId });
      }
    } catch (error) {
      debugError("loadData", error);
      showError("Gagal memuat data");
    }
  };

  useEffect(() => {
    debugLog("INIT", "Komponen Dashboard dimount", { 
      userId,
      userEmail: user?.email,
      darkMode // 🔥 Log dark mode status
    });
    
    if (userId) {
      loadData();
    } else {
      debugLog("INIT", "⚠️ User belum login, menunggu...");
    }
  }, [userId]);

  /* ================= PERMISSION ================= */
  const requestPermission = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      debugLog("PERMISSION", "Status izin galeri", { status });
      
      if (status !== "granted") {
        Alert.alert("Izin Ditolak", "Akses galeri diperlukan");
        showError("Izin akses galeri ditolak");
        return false;
      }
      return true;
    } catch (error) {
      debugError("requestPermission", error);
      showError("Gagal meminta izin");
      return false;
    }
  };

  /* ================= FOTO TUGAS ================= */
  const pickTaskImage = async () => {
    try {
      debugLog("TASK_IMAGE", "Memilih foto untuk tugas");
      
      if (!(await requestPermission())) {
        debugLog("TASK_IMAGE", "❌ Izin galeri ditolak");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7
      });

      debugLog("TASK_IMAGE", "Hasil image picker", { 
        canceled: result.canceled,
        hasAssets: !!result.assets?.length 
      });

      if (!result.canceled) {
        setTempPhoto(result.assets[0].uri);
        debugLog("TASK_IMAGE", "✅ Foto tugas dipilih", { 
          uri: result.assets[0].uri 
        });
        showSuccess("Foto tugas berhasil dipilih");
      } else {
        debugLog("TASK_IMAGE", "⚠️ User membatalkan pemilihan foto");
        showInfo("Pemilihan foto dibatalkan");
      }
    } catch (error) {
      debugError("pickTaskImage", error);
      showError("Gagal memilih foto");
    }
  };

  /* ================= SIMPAN (ADD / EDIT) ================= */
  const saveTugas = async () => {
    try {
      if (!userId) {
        Alert.alert("Error", "User tidak ditemukan. Silakan login kembali.");
        debugLog("SAVE", "❌ User ID tidak ditemukan");
        showError("User tidak ditemukan");
        return;
      }

      debugLog("SAVE", "Menyimpan tugas", { 
        name, 
        pertemuan, 
        editingId, 
        hasTempPhoto: !!tempPhoto,
        userId 
      });

      if (!name || !pertemuan) {
        debugLog("SAVE", "❌ Validasi gagal", { name, pertemuan });
        showError("Nama dan pertemuan harus diisi");
        return;
      }

      let updated: Tugas[];
      const storageKey = `data_tugas_${userId}`;
      let message = "";

      if (editingId) {
        debugLog("SAVE", "Mode: EDIT tugas", { editingId, userId });
        updated = tugasList.map(item =>
          item.id === editingId
            ? { ...item, name, pertemuan, photo: tempPhoto ?? item.photo }
            : item
        );
        message = "✅ Tugas berhasil diperbarui!";
      } else {
        debugLog("SAVE", "Mode: ADD tugas baru", { userId });
        updated = [
          ...tugasList,
          {
            id: Date.now().toString(),
            name,
            pertemuan,
            photo: tempPhoto,
            completed: false
          }
        ];
        message = "🎉 Tugas baru berhasil ditambahkan!";
      }

      debugLog("SAVE", "Data yang akan disimpan", { 
        updatedCount: updated.length,
        userId,
        storageKey,
        updatedItems: updated.map(item => ({ id: item.id, name: item.name }))
      });

      setTugasList(updated);
      updateTaskCounts(updated);
      await AsyncStorage.setItem(storageKey, JSON.stringify(updated));

      debugLog("SAVE", "✅ Tugas berhasil disimpan untuk user", { userId });
      
      showSuccess(message);

      // Reset form
      setName("");
      setPertemuan("");
      setTempPhoto(undefined);
      setEditingId(null);
      setModalVisible(false);
    } catch (error) {
      debugError("saveTugas", error);
      showError("❌ Gagal menyimpan tugas");
    }
  };

  /* ================= DELETE ================= */
  const deleteTugas = (id: string) => {
    try {
      debugLog("DELETE", "Konfirmasi hapus tugas dipanggil", { id, userId });
      
      const tugasToDelete = tugasList.find(item => item.id === id);
      debugLog("DELETE", "Tugas yang akan dihapus", tugasToDelete);
      
      if (Platform.OS === 'web') {
        debugLog("WEB", "Menggunakan window.confirm untuk web");
        const userConfirmed = window.confirm("Yakin ingin menghapus tugas ini?");
        
        if (userConfirmed) {
          debugLog("WEB", "User mengonfirmasi hapus via window.confirm", { id, userId });
          handleDelete(id);
        } else {
          debugLog("WEB", "User membatalkan via window.confirm", { id, userId });
          showInfo("Penghapusan tugas dibatalkan");
        }
      } else {
        Alert.alert(
          "Hapus Tugas", 
          "Yakin ingin menghapus?", 
          [
            { 
              text: "Batal", 
              style: "cancel",
              onPress: () => {
                debugLog("ALERT", "User memilih BATAL", { id, userId });
                showInfo("Penghapusan tugas dibatalkan");
              }
            },
            { 
              text: "Hapus", 
              style: "destructive", 
              onPress: () => {
                debugLog("ALERT", "User memilih HAPUS", { id, userId });
                handleDelete(id);
              }
            }
          ]
        );
      }

    } catch (error) {
      debugError("deleteTugas-confirmation", error);
      showError("Gagal menghapus tugas");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      if (!userId) {
        Alert.alert("Error", "User tidak ditemukan. Silakan login kembali.");
        debugLog("DELETE", "❌ User ID tidak ditemukan saat menghapus");
        showError("User tidak ditemukan");
        return;
      }

      debugLog("DELETE", "Mulai proses hapus tugas", { 
        id, 
        currentTugasCount: tugasList.length,
        userId 
      });

      const tugasExists = tugasList.some(item => item.id === id);
      if (!tugasExists) {
        debugLog("DELETE", "❌ Tugas tidak ditemukan", { id });
        showError("Tugas tidak ditemukan");
        return;
      }

      debugLog("DELETE", "Menghapus tugas dari state", { id });
      
      const tugasDihapus = tugasList.find(item => item.id === id);
      const filtered = tugasList.filter(item => {
        const keep = item.id !== id;
        debugLog("DELETE", `Item ${item.id} ${keep ? "dijaga" : "dihapus"}`, { 
          name: item.name, 
          keep 
        });
        return keep;
      });

      setTugasList(filtered);
      updateTaskCounts(filtered);
      debugLog("DELETE", "State berhasil diupdate", { 
        beforeCount: tugasList.length,
        afterCount: filtered.length,
        userId 
      });

      const storageKey = `data_tugas_${userId}`;
      debugLog("DELETE", "Menyimpan ke AsyncStorage", { storageKey });
      await AsyncStorage.setItem(storageKey, JSON.stringify(filtered));
      
      debugLog("DELETE", "✅ Hapus tugas BERHASIL", { 
        id, 
        userId,
        remainingCount: filtered.length,
        remainingItems: filtered.map(item => ({ id: item.id, name: item.name }))
      });

      showSuccess(`🗑️ Tugas "${tugasDihapus?.name}" berhasil dihapus`);

    } catch (error) {
      debugError("handleDelete", error);
      showError("Gagal menghapus tugas");
    }
  };

  /* ================= UI ================= */
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Toast Notification dengan darkMode prop */}
      <CustomToast 
        key={Date.now()}
        message={toastMessage}
        type={toastType}
        visible={showToast}
        duration={toastType === 'error' ? 4000 : 3000}
        darkMode={darkMode} // 🔥 Kirim prop darkMode
      />

      {/* HEADER */}
      <View style={[styles.header, { backgroundColor: colors.headerBackground }]}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
          📚 Manajemen Tugas
        </Text>
        <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
          Kelola tugas kuliah Anda dengan mudah
        </Text>
        {userId && (
          <View style={styles.userInfoContainer}>
            <Text style={[styles.userInfo, { color: colors.textTertiary }]}>
              User: {user?.email?.split('@')[0]} • {tugasList.length} tugas
            </Text>
            
            {/* Dark Mode Indicator */}
            <View style={[styles.darkModeIndicator, { 
              backgroundColor: darkMode ? '#333' : '#f0f0f0' 
            }]}>
              <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
                Mode: {darkMode ? "🌙 Dark" : "☀️ Light"}
              </Text>
            </View>
            
            {/* STATISTIK TUGAS */}
            <View style={[styles.taskStats, { backgroundColor: colors.statBg }]}>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: colors.primary }]}>
                  {tugasList.length}
                </Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  Total
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: colors.warning }]}>
                  {pendingTasksCount}
                </Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  Belum
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: colors.success }]}>
                  {completedTasksCount}
                </Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  Selesai
                </Text>
              </View>
            </View>
          </View>
        )}
      </View>

      {/* PANEL NOTIFIKASI */}
      <View style={[
        styles.notificationPanel, 
        { backgroundColor: colors.panelBg }
      ]}>
        <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>
          🔔 Notifikasi Tugas
        </Text>
        <View style={styles.notificationButtons}>
          <TouchableOpacity 
            style={[styles.notifButton, { backgroundColor: colors.primary }]}
            onPress={showUnfinishedTasksNotification}
          >
            <Text style={[styles.notifButtonText, { color: colors.buttonText }]}>
              Lihat Status Tugas
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {!userId ? (
        <View style={styles.loginPrompt}>
          <Text style={[styles.loginText, { color: colors.textSecondary }]}>
            Silakan login untuk melihat tugas Anda
          </Text>
          <TouchableOpacity 
            style={[styles.loginButton, { backgroundColor: colors.buttonBg }]}
            onPress={() => router.replace("/")}
          >
            <Text style={[styles.loginButtonText, { color: colors.buttonText }]}>
              Login
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <TouchableOpacity
            style={[
              styles.addButton, 
              { 
                backgroundColor: colors.buttonBg,
                shadowColor: colors.shadow
              }
            ]}
            onPress={() => {
              debugLog("MODAL", "Membuka modal tambah tugas", { userId });
              setModalVisible(true);
            }}
          >
            <Text style={[styles.buttonText, { color: colors.buttonText }]}>
              + Tambah Tugas Baru
            </Text>
          </TouchableOpacity>

          <FlatList
            data={tugasList}
            keyExtractor={item => item.id}
            renderItem={({ item, index }) => (
              <View style={[
                styles.card,
                { 
                  backgroundColor: colors.cardBackground,
                  shadowColor: colors.shadow
                },
                item.completed && { 
                  backgroundColor: colors.completedBg,
                  opacity: 0.9 
                }
              ]}>
                {/* TOGGLE COMPLETION BUTTON */}
                <TouchableOpacity 
                  style={styles.completionButton}
                  onPress={() => toggleTaskCompletion(item.id)}
                >
                  <Text style={styles.completionIcon}>
                    {item.completed ? '✅' : '⬜'}
                  </Text>
                </TouchableOpacity>

                {item.photo ? (
                  <Image source={{ uri: item.photo }} style={styles.photo} />
                ) : (
                  <View style={[
                    styles.placeholder, 
                    { backgroundColor: colors.placeholderBg }
                  ]}>
                    <Text style={styles.placeholderText}>📘</Text>
                  </View>
                )}

                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={[
                    styles.nama, 
                    { color: colors.textPrimary },
                    item.completed && styles.completedText
                  ]}>
                    {item.name}
                  </Text>
                  <Text style={[
                    styles.pertemuan, 
                    { color: colors.textSecondary },
                    item.completed && styles.completedText
                  ]}>
                    Pertemuan: {item.pertemuan}
                  </Text>
                  
                  {/* STATUS */}
                  <Text style={[
                    styles.statusText,
                    item.completed ? styles.statusCompleted : styles.statusPending
                  ]}>
                    {item.completed ? '✓ Selesai' : '✗ Belum selesai'}
                  </Text>
                </View>

                <View style={styles.actionBox}>
                  <TouchableOpacity
                    style={[styles.editBtn, { backgroundColor: colors.primary }]}
                    onPress={() => {
                      debugLog("EDIT", "Membuka modal edit tugas", { 
                        id: item.id, 
                        index,
                        userId 
                      });
                      setEditingId(item.id);
                      setName(item.name);
                      setPertemuan(item.pertemuan);
                      setTempPhoto(item.photo);
                      setModalVisible(true);
                    }}
                  >
                    <Text style={styles.actionText}>Edit</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.deleteBtn, { backgroundColor: colors.danger }]}
                    onPress={() => {
                      debugLog("UI", "Tombol hapus ditekan", { 
                        id: item.id, 
                        name: item.name,
                        index,
                        userId 
                      });
                      deleteTugas(item.id);
                    }}
                  >
                    <Text style={styles.actionText}>Hapus</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  Belum ada tugas
                </Text>
                <Text style={[styles.emptySubtext, { color: colors.textTertiary }]}>
                  Tekan "Tambah Tugas" untuk menambahkan tugas baru
                </Text>
              </View>
            }
            contentContainerStyle={tugasList.length === 0 ? { flex: 1 } : {}}
          />
        </>
      )}

      {/* MODAL */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modal}>
          <View style={[styles.modalBox, { backgroundColor: colors.modalBg }]}>
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              {editingId ? "Edit Tugas" : "Tambah Tugas Baru"}
            </Text>
            
            <TextInput
              placeholder="Nama Tugas"
              placeholderTextColor={colors.textSecondary}
              value={name}
              onChangeText={(text) => {
                setName(text);
                debugLog("INPUT", "Nama tugas diubah", { value: text });
              }}
              style={[
                styles.input, 
                { 
                  borderColor: colors.border,
                  backgroundColor: colors.inputBg,
                  color: colors.textPrimary
                }
              ]}
            />
            <TextInput
              placeholder="Pertemuan"
              placeholderTextColor={colors.textSecondary}
              value={pertemuan}
              onChangeText={(text) => {
                setPertemuan(text);
                debugLog("INPUT", "Pertemuan diubah", { value: text });
              }}
              style={[
                styles.input, 
                { 
                  borderColor: colors.border,
                  backgroundColor: colors.inputBg,
                  color: colors.textPrimary
                }
              ]}
            />

            <TouchableOpacity 
              style={[
                styles.upload, 
                { 
                  borderColor: colors.border,
                  backgroundColor: colors.inputBg
                }
              ]} 
              onPress={pickTaskImage}
            >
              <Text style={[styles.uploadText, { color: colors.textPrimary }]}>
                📁 Upload Foto Tugas
              </Text>
            </TouchableOpacity>

            {tempPhoto && (
              <Image source={{ uri: tempPhoto }} style={[
                styles.previewImage, 
                { borderColor: colors.border }
              ]} />
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.saveBtn, { backgroundColor: colors.buttonBg }]} 
                onPress={() => {
                  debugLog("MODAL", "Tombol simpan ditekan");
                  saveTugas();
                }}
              >
                <Text style={[styles.buttonText, { color: colors.buttonText }]}>
                  Simpan
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.cancelBtn, { backgroundColor: colors.border }]}
                onPress={() => {
                  debugLog("MODAL", "Modal ditutup");
                  setModalVisible(false);
                  setEditingId(null);
                  setName("");
                  setPertemuan("");
                  setTempPhoto(undefined);
                  showInfo("Pembuatan tugas dibatalkan");
                }}
              >
                <Text style={[styles.cancelText, { color: colors.textPrimary }]}>
                  Batal
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

/* ================= STYLE ================= */
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 20,
  },
  
  /* Toast Styles */
  toastIcon: {
    fontSize: 20,
    marginRight: 10,
    color: '#fff',
  },
  toastText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },

  header: { 
    alignItems: "center", 
    marginBottom: 20,
    marginTop: 10,
    borderRadius: 12,
    padding: 15,
  },
  headerTitle: { 
    fontSize: 24, 
    fontWeight: "bold", 
    marginBottom: 5,
  },
  headerSubtitle: { 
    fontSize: 14, 
    marginBottom: 5,
  },
  userInfoContainer: {
    alignItems: "center",
    marginTop: 10,
  },
  userInfo: {
    fontSize: 12,
    fontStyle: "italic",
    marginBottom: 10,
  },

  darkModeIndicator: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    marginBottom: 10,
  },

  /* Notification Panel */
  notificationPanel: {
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  panelTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  notificationButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  notifButton: {
    padding: 15,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  notifButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },

  /* Task Statistics */
  taskStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderRadius: 10,
    padding: 10,
    width: '100%',
    maxWidth: 300,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 10,
    marginTop: 2,
  },

  addButton: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  buttonText: { 
    textAlign: "center", 
    fontWeight: "bold",
    fontSize: 16,
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderRadius: 12,
    marginVertical: 8,
    elevation: 2,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  completionButton: {
    marginRight: 10,
  },
  completionIcon: {
    fontSize: 20,
  },
  photo: { 
    width: 55, 
    height: 55, 
    borderRadius: 8,
  },
  placeholder: {
    width: 55,
    height: 55,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
  },
  placeholderText: {
    fontSize: 24,
  },
  nama: { 
    fontWeight: "bold", 
    fontSize: 16,
    marginBottom: 3,
  },
  pertemuan: { 
    fontSize: 14,
  },
  completedText: {
    textDecorationLine: 'line-through',
    opacity: 0.7,
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 4,
  },
  statusCompleted: {
    color: '#4CAF50',
  },
  statusPending: {
    color: '#FF9800',
  },

  actionBox: { 
    flexDirection: "row", 
    gap: 8,
  },
  editBtn: {
    padding: 8,
    borderRadius: 6,
    minWidth: 50,
    alignItems: "center",
  },
  deleteBtn: {
    padding: 8,
    borderRadius: 6,
    minWidth: 50,
    alignItems: "center",
  },
  actionText: { 
    color: "#fff", 
    fontSize: 12,
    fontWeight: "500",
  },

  modal: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
  },
  modalBox: {
    margin: 25,
    padding: 25,
    borderRadius: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: { 
    borderWidth: 1, 
    padding: 14, 
    borderRadius: 10, 
    marginVertical: 8,
    fontSize: 16,
  },
  upload: {
    height: 50,
    borderWidth: 2,
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 15,
    borderRadius: 10,
  },
  uploadText: {
    fontSize: 16,
  },
  previewImage: {
    width: 120,
    height: 120,
    alignSelf: "center",
    marginVertical: 15,
    borderRadius: 10,
    borderWidth: 2,
  },
  modalButtons: {
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
  },
  saveBtn: {
    padding: 14,
    borderRadius: 10,
    flex: 1,
  },
  cancelBtn: {
    padding: 14,
    borderRadius: 10,
    flex: 1,
  },
  cancelText: {
    textAlign: "center",
    fontWeight: "500",
    fontSize: 16,
  },

  emptyContainer: {
    alignItems: "center",
    padding: 40,
    marginTop: 40,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    textAlign: "center",
    marginTop: 5,
  },

  loginPrompt: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  loginText: {
    fontSize: 18,
    marginBottom: 20,
    textAlign: "center",
  },
  loginButton: {
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 10,
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: "bold",
  },
});