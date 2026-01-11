import { useRouter, useFocusEffect } from "expo-router";
import { onAuthStateChanged } from "firebase/auth";
import { collection, getDocs, query, where } from "firebase/firestore";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { auth, db } from "../../firebaseConfig";
import { useAuth } from "./_layout"; // 🔥 DARK MODE CONTEXT

export default function DashboardScreen() {
  const router = useRouter();
  const [studentData, setStudentData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { darkMode } = useAuth(); // Mengambil darkMode dari context

  /* ================= AUTH & LOAD DATA ================= */
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user?.email) {
        router.replace("/login");
        return;
      }

      try {
        const q = query(
          collection(db, "users"),
          where("email", "==", user.email)
        );
        const snap = await getDocs(q);

        if (!snap.empty) {
          const data = snap.docs[0].data();

          // 🔹 DATA AKADEMIK DUMMY
          const akademik = {
            semester: 5,
            ip: 3.7,
            ipk: 3.65,
            totalSks: 98,
            status: "Aktif",
            kehadiran: 100,
            matkul: 8,
            tugas: 3,
            presensi: 95,
          };

          setStudentData({ ...data, ...akademik });
        } else {
          Alert.alert("Error", "Data mahasiswa tidak ditemukan");
        }
      } catch (err) {
        Alert.alert("Error", "Gagal memuat data");
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  /* ================= NOTIF SAAT LOGIN ================= */
  useFocusEffect(
    useCallback(() => {
      if (studentData) {
        const timer = setTimeout(() => {
          Alert.alert(
            "🎓 Selamat Datang",
            `Halo ${studentData.nama.split(" ")[0]} 👋

📌 Semester: ${studentData.semester}
📊 IP: ${studentData.ip}
📈 IPK: ${studentData.ipk}

📝 ${studentData.tugas} tugas belum dikumpulkan
📢 Jadwal UTS akan diumumkan`
          );
        }, 400);

        return () => clearTimeout(timer);
      }
    }, [studentData])
  );

  // Theme colors berdasarkan darkMode
  const theme = {
    light: {
      background: "#f8fafc",
      cardBackground: "#ffffff",
      headerBackground: "#4A90E2",
      textPrimary: "#1e293b",
      textSecondary: "#64748b",
      textTertiary: "#94a3b8",
      border: "#e2e8f0",
      shadow: "#000000",
      primary: "#4A90E2",
      success: "#28a745",
      warning: "#ffc107",
      danger: "#dc3545",
      motivationBg: "#f0f9ff",
      motivationBorder: "#e0f2fe",
      motivationText: "#0369a1",
      statCardBg: "#ffffff",
    },
    dark: {
      background: "#121212",
      cardBackground: "#1e1e1e",
      headerBackground: "#0D47A1",
      textPrimary: "#ffffff",
      textSecondary: "#b0b0b0",
      textTertiary: "#808080",
      border: "#2d2d2d",
      shadow: "#000000",
      primary: "#64B5F6",
      success: "#4CAF50",
      warning: "#FFB74D",
      danger: "#E57373",
      motivationBg: "#0D3C61",
      motivationBorder: "#1A4D7E",
      motivationText: "#90CAF9",
      statCardBg: "#252525",
    }
  };

  const colors = darkMode ? theme.dark : theme.light;

  if (loading) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          Memuat data mahasiswa...
        </Text>
      </View>
    );
  }

  if (!studentData) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.textPrimary }}>
          Data mahasiswa tidak ditemukan
        </Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]} 
      showsVerticalScrollIndicator={false}
    >
      {/* ================= HEADER PROFILE ================= */}
      <View style={[styles.header, { backgroundColor: colors.headerBackground }]}>
        <View style={styles.profileSection}>
          <View style={[styles.avatarContainer, { borderColor: "#fff" }]}>
            <Image
              source={{
                uri:
                  studentData.foto ||
                  "https://cdn-icons-png.flaticon.com/512/149/149071.png",
              }}
              style={styles.avatar}
            />
          </View>
          
          <View style={styles.profileInfo}>
            <Text style={[styles.name, { color: "#fff" }]}>{studentData.nama}</Text>
            <Text style={[styles.nim, { color: "#e2e8f0" }]}>{studentData.nim}</Text>
            <Text style={[styles.jurusan, { color: "#cbd5e1" }]}>{studentData.jurusan}</Text>
          </View>
        </View>

        <View style={[styles.welcomeBox, { backgroundColor: "rgba(255, 255, 255, 0.15)" }]}>
          <Text style={[styles.welcomeText, { color: "#fff" }]}>
            Selamat datang kembali,{" "}
            <Text style={styles.welcomeName}>
              {studentData.nama.split(" ")[0]}
            </Text>{" "}
            👋
          </Text>
          <Text style={[styles.welcomeSubtext, { color: "#e2e8f0" }]}>
            Semangat mengejar impian dan raih prestasi terbaik!
          </Text>
        </View>
      </View>

      {/* ================= STATISTIK CEPAT ================= */}
      <View style={styles.quickStats}>
        <View style={[styles.statCard, { backgroundColor: colors.statCardBg }]}>
          <Text style={styles.statIcon}>📚</Text>
          <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
            {studentData.matkul}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Mata Kuliah
          </Text>
        </View>
        
        <View style={[styles.statCard, { backgroundColor: colors.statCardBg }]}>
          <Text style={styles.statIcon}>📝</Text>
          <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
            {studentData.tugas}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Tugas
          </Text>
        </View>
        
        <View style={[styles.statCard, { backgroundColor: colors.statCardBg }]}>
          <Text style={styles.statIcon}>📊</Text>
          <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
            {studentData.presensi}%
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Presensi
          </Text>
        </View>
      </View>

      {/* ================= INFO AKADEMIK UTAMA ================= */}
      <View style={[styles.card, { backgroundColor: colors.cardBackground }]}>
        <Text style={[styles.cardTitle, { color: colors.textPrimary, borderBottomColor: colors.border }]}>
          📊 Info Akademik
        </Text>
        <View style={styles.academicGrid}>
          <View style={[styles.academicItem, { backgroundColor: darkMode ? "#252525" : "#f8fafc" }]}>
            <Text style={[styles.academicLabel, { color: colors.textSecondary }]}>
              Semester
            </Text>
            <Text style={[styles.academicValue, { color: colors.textPrimary }]}>
              {studentData.semester}
            </Text>
          </View>
          
          <View style={[styles.academicItem, { backgroundColor: darkMode ? "#252525" : "#f8fafc" }]}>
            <Text style={[styles.academicLabel, { color: colors.textSecondary }]}>
              IP
            </Text>
            <Text style={[styles.academicValue, { color: colors.success }]}>
              {studentData.ip}
            </Text>
          </View>
          
          <View style={[styles.academicItem, { backgroundColor: darkMode ? "#252525" : "#f8fafc" }]}>
            <Text style={[styles.academicLabel, { color: colors.textSecondary }]}>
              IPK
            </Text>
            <Text style={[styles.academicValue, { color: colors.primary }]}>
              {studentData.ipk}
            </Text>
          </View>
          
          <View style={[styles.academicItem, { backgroundColor: darkMode ? "#252525" : "#f8fafc" }]}>
            <Text style={[styles.academicLabel, { color: colors.textSecondary }]}>
              SKS
            </Text>
            <Text style={[styles.academicValue, { color: colors.textPrimary }]}>
              {studentData.totalSks}
            </Text>
          </View>
        </View>
      </View>

      {/* ================= STATUS AKADEMIK ================= */}
      <View style={[styles.card, { backgroundColor: colors.cardBackground }]}>
        <Text style={[styles.cardTitle, { color: colors.textPrimary, borderBottomColor: colors.border }]}>
          ✅ Status Akademik
        </Text>
        <View style={styles.statusContainer}>
          <View style={styles.statusItem}>
            <View style={[styles.statusDot, { 
              backgroundColor: studentData.status === "Aktif" ? colors.success : colors.danger 
            }]} />
            <Text style={[styles.statusText, { color: colors.textPrimary }]}>
              Status: {studentData.status}
            </Text>
          </View>
          
          <View style={styles.statusItem}>
            <View style={[styles.statusDot, { backgroundColor: colors.primary }]} />
            <Text style={[styles.statusText, { color: colors.textPrimary }]}>
              Kehadiran: {studentData.kehadiran}%
            </Text>
          </View>
          
          <View style={styles.statusItem}>
            <View style={[styles.statusDot, { backgroundColor: "#6f42c1" }]} />
            <Text style={[styles.statusText, { color: colors.textPrimary }]}>
              Tidak Ada Tunggakan
            </Text>
          </View>
        </View>
      </View>

      {/* ================= MOTIVASI ================= */}
      <View style={[
        styles.card, 
        { 
          backgroundColor: colors.motivationBg,
          borderWidth: 1,
          borderColor: colors.motivationBorder
        }
      ]}>
        <Text style={[styles.cardTitle, { 
          color: colors.motivationText, 
          borderBottomColor: darkMode ? "#1A4D7E" : "#e0f2fe" 
        }]}>
          💡 Motivasi Hari Ini
        </Text>
        <View style={styles.motivationContent}>
          <Text style={[styles.motivationText, { color: colors.motivationText }]}>
            {studentData.ip >= 3.5
              ? "Selamat! Prestasi akademik kamu luar biasa 🎉 Pertahankan semangat belajar dan terus raih impian!"
              : "Terus semangat belajar! Setiap usaha yang kamu lakukan hari ini adalah investasi untuk masa depan yang lebih baik 💪"}
          </Text>
          
          <View style={[styles.motivationStats, { 
            backgroundColor: darkMode ? "rgba(144, 202, 249, 0.1)" : "rgba(2, 132, 199, 0.1)" 
          }]}>
            <Text style={[styles.motivationStat, { color: colors.motivationText }]}>
              {studentData.ip >= 3.5 ? "🎓 Potensi Cumlaude" : "📚 Masih Berjuang"}
            </Text>
            <Text style={[styles.motivationStat, { color: colors.motivationText }]}>
              {studentData.ip >= 3.5 ? "⭐ Prestasi Tinggi" : "💪 Butuh Peningkatan"}
            </Text>
          </View>
        </View>
      </View>

      {/* ================= INFO PENTING ================= */}
      <View style={[styles.card, { backgroundColor: colors.cardBackground }]}>
        <Text style={[styles.cardTitle, { color: colors.textPrimary, borderBottomColor: colors.border }]}>
          📢 Informasi Penting
        </Text>
        <View style={styles.infoList}>
          <View style={[styles.infoItem, { borderBottomColor: colors.border }]}>
            <Text style={styles.infoIcon}>📅</Text>
            <Text style={[styles.infoText, { color: colors.textPrimary }]}>
              UTS: 15-30 April 2024
            </Text>
          </View>
          
          <View style={[styles.infoItem, { borderBottomColor: colors.border }]}>
            <Text style={styles.infoIcon}>📝</Text>
            <Text style={[styles.infoText, { color: colors.textPrimary }]}>
              Pengumpulan tugas: 10 April 2024
            </Text>
          </View>
          
          <View style={[styles.infoItem, { borderBottomColor: colors.border }]}>
            <Text style={styles.infoIcon}>🎓</Text>
            <Text style={[styles.infoText, { color: colors.textPrimary }]}>
              Seminar proposal: 25 April 2024
            </Text>
          </View>
          
          <View style={[styles.infoItem, { borderBottomColor: colors.border }]}>
            <Text style={styles.infoIcon}>📚</Text>
            <Text style={[styles.infoText, { color: colors.textPrimary }]}>
              Pendaftaran KRS: 1 Mei 2024
            </Text>
          </View>
        </View>
      </View>

      {/* ================= FOOTER ================= */}
      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.textSecondary }]}>
          Sistem Informasi Akademik © 2024
        </Text>
        <Text style={[styles.footerSubtext, { color: colors.textTertiary }]}>
          Terakhir diperbarui: {new Date().toLocaleDateString('id-ID')}
        </Text>
        <Text style={[styles.darkModeIndicator, { color: colors.textTertiary, marginTop: 10 }]}>
          Mode: {darkMode ? "🌙 Dark" : "☀️ Light"}
        </Text>
      </View>
    </ScrollView>
  );
}

/* ================= STYLE ================= */

const styles = StyleSheet.create({
  container: { 
    flex: 1,
  },
  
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
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    padding: 25,
    paddingTop: 50,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },

  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },

  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    overflow: "hidden",
    marginRight: 15,
    elevation: 3,
  },

  avatar: { 
    width: "100%", 
    height: "100%",
    backgroundColor: '#e2e8f0'
  },

  profileInfo: {
    flex: 1,
  },

  name: { 
    fontSize: 22, 
    fontWeight: "bold",
    marginBottom: 2,
  },

  nim: { 
    fontSize: 14,
    marginBottom: 2,
  },

  jurusan: {
    fontSize: 13,
    fontStyle: 'italic',
  },

  welcomeBox: {
    padding: 15,
    borderRadius: 15,
    marginTop: 5,
  },

  welcomeText: { 
    fontSize: 16,
    lineHeight: 22,
  },

  welcomeName: {
    fontWeight: "bold",
  },

  welcomeSubtext: {
    fontSize: 13,
    marginTop: 5,
    fontStyle: 'italic',
  },

  quickStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    marginTop: -15,
  },

  statCard: {
    flex: 1,
    marginHorizontal: 5,
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },

  statIcon: {
    fontSize: 24,
    marginBottom: 5,
  },

  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 2,
  },

  statLabel: {
    fontSize: 12,
    textAlign: 'center',
  },

  card: {
    marginHorizontal: 15,
    marginVertical: 10,
    padding: 20,
    borderRadius: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },

  academicGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  academicItem: {
    width: '48%',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
  },

  academicLabel: { 
    fontSize: 12,
    marginBottom: 5,
  },

  academicValue: { 
    fontSize: 22, 
    fontWeight: "bold",
  },

  statusContainer: {
    marginTop: 5,
  },

  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingVertical: 8,
  },

  statusDot: { 
    width: 12, 
    height: 12, 
    borderRadius: 6, 
    marginRight: 12,
  },

  statusText: { 
    fontSize: 16,
    flex: 1,
  },

  motivationContent: {
    paddingTop: 5,
  },

  motivationText: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 15,
  },

  motivationStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 12,
    borderRadius: 10,
  },

  motivationStat: {
    fontSize: 14,
    fontWeight: '600',
  },

  infoList: {
    marginTop: 5,
  },

  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },

  infoIcon: {
    fontSize: 20,
    marginRight: 15,
    width: 30,
    textAlign: 'center',
  },

  infoText: {
    fontSize: 15,
    flex: 1,
  },

  footer: {
    alignItems: 'center',
    paddingVertical: 25,
    paddingHorizontal: 20,
    marginBottom: 10,
  },

  footerText: {
    fontSize: 14,
    marginBottom: 5,
  },

  footerSubtext: {
    fontSize: 12,
    fontStyle: 'italic',
  },

  darkModeIndicator: {
    fontSize: 12,
  },
});