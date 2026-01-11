import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { db } from "../../firebaseConfig";
import { collection, getDocs } from "firebase/firestore";
import { ListRenderItem } from "react-native";
import { useAuth } from "./_layout"; // 🔥 DARK MODE CONTEXT

interface Khs {
  id: string;
  namaMK: string;
  dosen: string;
  sks: number;
  nilai: number;
  nilaiHuruf: string;
  semester: number;
}

export default function LihatKhsScreen() {
  const [dataKhs, setDataKhs] = useState<Khs[]>([]);
  const [totalSks, setTotalSks] = useState(0);
  const [ip, setIp] = useState(0);
  const [loading, setLoading] = useState(true);
  const [semester, setSemester] = useState<string>("Semua");
  const { darkMode } = useAuth(); // 🔥 Ambil darkMode dari context

  // 🔥 Theme colors berdasarkan darkMode
  const theme = {
    light: {
      background: "#f8fafc",
      cardBackground: "#ffffff",
      textPrimary: "#1e293b",
      textSecondary: "#64748b",
      textTertiary: "#94a3b8",
      border: "#e2e8f0",
      shadow: "#000000",
      primary: "#3b82f6",
      success: "#10b981",
      warning: "#f59e0b",
      danger: "#ef4444",
      tableHeaderBg: "#475569",
      tableRowBg: "#ffffff",
      tableFooterBg: "#f8fafc",
      infoCardBg: "#ffffff",
      legendBg: "#f8fafc",
      refreshBtnBg: "#3b82f6",
      refreshBtnText: "#ffffff",
    },
    dark: {
      background: "#121212",
      cardBackground: "#1e1e1e",
      textPrimary: "#ffffff",
      textSecondary: "#b0b0b0",
      textTertiary: "#808080",
      border: "#2d2d2d",
      shadow: "#000000",
      primary: "#64B5F6",
      success: "#4CAF50",
      warning: "#FFB74D",
      danger: "#E57373",
      tableHeaderBg: "#2d3748",
      tableRowBg: "#252525",
      tableFooterBg: "#1e1e1e",
      infoCardBg: "#252525",
      legendBg: "#1e1e1e",
      refreshBtnBg: "#1976D2",
      refreshBtnText: "#ffffff",
    }
  };

  const colors = darkMode ? theme.dark : theme.light;

  /* ================= KONVERSI NILAI ================= */
  const nilaiBobot = (huruf: string) => {
    switch (huruf.toUpperCase()) {
      case "A": return 4.0;
      case "A-": return 3.7;
      case "B+": return 3.3;
      case "B": return 3.0;
      case "B-": return 2.7;
      case "C+": return 2.3;
      case "C": return 2.0;
      case "C-": return 1.7;
      case "D": return 1.0;
      case "E": return 0.0;
      default: return 0.0;
    }
  };

  const getNilaiColor = (huruf: string) => {
    switch (huruf.toUpperCase()) {
      case "A": return darkMode ? "#81C784" : "#10b981"; // green
      case "A-": return darkMode ? "#A5D6A7" : "#34d399"; // light green
      case "B+": return darkMode ? "#90CAF9" : "#60a5fa"; // blue
      case "B": return darkMode ? "#64B5F6" : "#3b82f6"; // blue
      case "B-": return darkMode ? "#FFD54F" : "#fbbf24"; // yellow
      case "C+": return darkMode ? "#FFB74D" : "#f59e0b"; // orange
      case "C": return darkMode ? "#FF8A65" : "#f97316"; // orange
      case "C-": return darkMode ? "#E57373" : "#ef4444"; // red
      case "D": return darkMode ? "#EF5350" : "#dc2626"; // red
      case "E": return darkMode ? "#D32F2F" : "#991b1b"; // dark red
      default: return darkMode ? "#90A4AE" : "#6b7280"; // gray
    }
  };

  /* ================= HITUNG IP ================= */
  const hitungIP = (data: Khs[]) => {
    let totalBobot = 0;
    let totalSks = 0;

    data.forEach(item => {
      const bobot = nilaiBobot(item.nilaiHuruf);
      totalBobot += bobot * item.sks;
      totalSks += item.sks;
    });

    setTotalSks(totalSks);
    setIp(totalSks === 0 ? 0 : Number((totalBobot / totalSks).toFixed(2)));
    
    if (data.length > 0) {
      const semesterCount: {[key: number]: number} = {};
      data.forEach(item => {
        semesterCount[item.semester] = (semesterCount[item.semester] || 0) + 1;
      });
      const mostCommon = Object.keys(semesterCount).reduce((a, b) => 
        semesterCount[parseInt(a)] > semesterCount[parseInt(b)] ? a : b
      );
      setSemester(`Semester ${mostCommon}`);
    }
  };

  /* ================= FETCH FIREBASE ================= */
  const fetchKhs = async () => {
    try {
      setLoading(true);
      const snapshot = await getDocs(collection(db, "khs"));
      const data: Khs[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...(doc.data() as Omit<Khs, "id">),
      }));

      const sortedData = data.sort((a, b) => {
        if (a.semester !== b.semester) {
          return a.semester - b.semester;
        }
        return a.namaMK.localeCompare(b.namaMK);
      });

      setDataKhs(sortedData);
      hitungIP(sortedData);
    } catch (error) {
      console.error("Error fetching KHS:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKhs();
  }, []);

  /* ================= HEADER TABEL ================= */
  const renderTableHeader = () => (
    <View style={[styles.tableHeader, { backgroundColor: colors.tableHeaderBg }]}>
      <Text style={[styles.headerCell, { flex: 0.8, color: "#ffffff" }]}>No</Text>
      <Text style={[styles.headerCell, { flex: 3, color: "#ffffff" }]}>Mata Kuliah</Text>
      <Text style={[styles.headerCell, { flex: 2, color: "#ffffff" }]}>Dosen</Text>
      <Text style={[styles.headerCell, { flex: 1, color: "#ffffff" }]}>SKS</Text>
      <Text style={[styles.headerCell, { flex: 1, color: "#ffffff" }]}>Nilai</Text>
      <Text style={[styles.headerCell, { flex: 1, color: "#ffffff" }]}>Huruf</Text>
    </View>
  );

  /* ================= ROW ITEM ================= */
  const renderItem: ListRenderItem<Khs> = ({ item, index }) => (
    <View style={[
      styles.tableRow, 
      { 
        backgroundColor: colors.tableRowBg,
        borderBottomColor: colors.border
      }
    ]}>
      <Text style={[styles.cell, { flex: 0.8, color: colors.textPrimary }]}>
        {index + 1}
      </Text>
      <Text style={[
        styles.cell, 
        { 
          flex: 3, 
          fontWeight: '600',
          color: colors.textPrimary 
        }
      ]}>
        {item.namaMK}
      </Text>
      <Text style={[styles.cell, { flex: 2, color: colors.textSecondary }]}>
        {item.dosen}
      </Text>
      <Text style={[styles.cell, { flex: 1, color: colors.textPrimary }]}>
        {item.sks}
      </Text>
      <Text style={[styles.cell, { flex: 1, color: colors.textPrimary }]}>
        {item.nilai}
      </Text>
      <View style={[styles.cell, { flex: 1 }]}>
        <View style={[
          styles.nilaiBadge, 
          { 
            backgroundColor: getNilaiColor(item.nilaiHuruf) + '20',
            borderWidth: 1,
            borderColor: getNilaiColor(item.nilaiHuruf) + '40'
          }
        ]}>
          <Text style={[
            styles.nilaiText, 
            { color: getNilaiColor(item.nilaiHuruf) }
          ]}>
            {item.nilaiHuruf}
          </Text>
        </View>
      </View>
    </View>
  );

  /* ================= LOADING ================= */
  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          Memuat data KHS...
        </Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]} 
      showsVerticalScrollIndicator={false}
    >
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          📚 Kartu Hasil Studi
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Rekap Nilai Akademik
        </Text>
        
        {/* Dark Mode Indicator */}
        <View style={[
          styles.darkModeIndicator, 
          { 
            backgroundColor: darkMode ? '#333' : '#f0f0f0',
            marginTop: 8
          }
        ]}>
          <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
            Mode: {darkMode ? "🌙 Dark" : "☀️ Light"}
          </Text>
        </View>
      </View>

      {/* INFO CARD */}
      <View style={[
        styles.infoCard, 
        { 
          backgroundColor: colors.infoCardBg,
          shadowColor: colors.shadow
        }
      ]}>
        <View style={styles.infoRow}>
          <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
            Status
          </Text>
          <Text style={[styles.infoValue, { color: colors.textPrimary }]}>
            Aktif
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
            Semester
          </Text>
          <Text style={[styles.infoValue, { color: colors.textPrimary }]}>
            {semester}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
            Total Mata Kuliah
          </Text>
          <Text style={[styles.infoValue, { color: colors.textPrimary }]}>
            {dataKhs.length}
          </Text>
        </View>
      </View>

      {/* IP SUMMARY */}
      <View style={styles.summaryContainer}>
        <View style={[styles.summaryCard, { 
          backgroundColor: darkMode ? '#1976D2' : '#3b82f6',
          shadowColor: colors.shadow
        }]}>
          <Text style={styles.summaryLabel}>Total SKS</Text>
          <Text style={styles.summaryValue}>{totalSks}</Text>
          <Text style={styles.summaryUnit}>SKS</Text>
        </View>
        
        <View style={[styles.summaryCard, { 
          backgroundColor: darkMode ? '#388E3C' : '#10b981',
          shadowColor: colors.shadow
        }]}>
          <Text style={styles.summaryLabel}>IP Semester</Text>
          <Text style={styles.summaryValue}>{ip.toFixed(2)}</Text>
          <Text style={styles.summaryUnit}>Skala 4.0</Text>
        </View>
        
        <View style={[styles.summaryCard, { 
          backgroundColor: darkMode ? '#7B1FA2' : '#8b5cf6',
          shadowColor: colors.shadow
        }]}>
          <Text style={styles.summaryLabel}>Predikat</Text>
          <Text style={styles.summaryValue}>
            {ip >= 3.5 ? "Sangat Baik" : 
             ip >= 3.0 ? "Baik" : 
             ip >= 2.5 ? "Cukup" : 
             ip >= 2.0 ? "Kurang" : "Sangat Kurang"}
          </Text>
          <Text style={styles.summaryUnit}>Kinerja</Text>
        </View>
      </View>

      {/* TABEL HEADER */}
      <View style={[
        styles.tableContainer, 
        { 
          backgroundColor: colors.cardBackground,
          shadowColor: colors.shadow
        }
      ]}>
        {renderTableHeader()}
        
        {/* TABEL CONTENT */}
        {dataKhs.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>
              Belum Ada Data KHS
            </Text>
            <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
              Data KHS akan muncul setelah diinput melalui form input
            </Text>
          </View>
        ) : (
          <FlatList
            data={dataKhs}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            scrollEnabled={false}
            ListFooterComponent={
              <View style={[
                styles.tableFooter, 
                { 
                  backgroundColor: colors.tableFooterBg,
                  borderTopColor: colors.border
                }
              ]}>
                <Text style={[styles.footerLabel, { color: colors.textPrimary }]}>
                  Jumlah
                </Text>
                <Text style={[styles.footerValue, { color: colors.primary }]}>
                  {dataKhs.length} mata kuliah
                </Text>
                <Text style={[styles.footerValue, { color: colors.primary }]}>
                  {totalSks} SKS
                </Text>
              </View>
            }
          />
        )}
      </View>

      {/* LEGENDA NILAI */}
      <View style={[
        styles.legendContainer, 
        { 
          backgroundColor: colors.legendBg,
          borderColor: colors.border
        }
      ]}>
        <Text style={[styles.legendTitle, { color: colors.textPrimary }]}>
          Legenda Nilai:
        </Text>
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[
              styles.legendColor, 
              { backgroundColor: darkMode ? '#81C784' : '#10b981' }
            ]} />
            <Text style={[styles.legendText, { color: colors.textSecondary }]}>
              A (4.0)
            </Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[
              styles.legendColor, 
              { backgroundColor: darkMode ? '#64B5F6' : '#3b82f6' }
            ]} />
            <Text style={[styles.legendText, { color: colors.textSecondary }]}>
              B (3.0)
            </Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[
              styles.legendColor, 
              { backgroundColor: darkMode ? '#FFB74D' : '#f59e0b' }
            ]} />
            <Text style={[styles.legendText, { color: colors.textSecondary }]}>
              C (2.0)
            </Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[
              styles.legendColor, 
              { backgroundColor: darkMode ? '#E57373' : '#ef4444' }
            ]} />
            <Text style={[styles.legendText, { color: colors.textSecondary }]}>
              D/E (0-1)
            </Text>
          </View>
        </View>
      </View>

      {/* REFRESH BUTTON */}
      <Text 
        style={[
          styles.refreshButton, 
          { 
            backgroundColor: colors.refreshBtnBg,
            color: colors.refreshBtnText,
            shadowColor: colors.shadow
          }
        ]} 
        onPress={fetchKhs}
      >
        🔄 Refresh Data
      </Text>

      {/* COPYRIGHT / FOOTER */}
      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.textTertiary }]}>
          Sistem Informasi Akademik © 2024
        </Text>
        <Text style={[styles.footerSubtext, { color: colors.textTertiary }]}>
          Terakhir diperbarui: {new Date().toLocaleDateString('id-ID')}
        </Text>
      </View>
    </ScrollView>
  );
}

/* ================= STYLE ================= */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },

  /* HEADER */
  header: {
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },

  darkModeIndicator: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },

  /* INFO CARD */
  infoCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "600",
  },

  /* SUMMARY */
  summaryContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    alignItems: "center",
    elevation: 3,
  },
  summaryLabel: {
    fontSize: 12,
    color: "rgba(255,255,255,0.9)",
    fontWeight: "500",
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
    marginBottom: 2,
  },
  summaryUnit: {
    fontSize: 11,
    color: "rgba(255,255,255,0.8)",
  },

  /* TABLE */
  tableContainer: {
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
    elevation: 2,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  tableHeader: {
    flexDirection: "row",
    paddingVertical: 14,
    paddingHorizontal: 12,
  },
  headerCell: {
    fontSize: 13,
    fontWeight: "bold",
    textAlign: "center",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  cell: {
    textAlign: "center",
    fontSize: 13,
    paddingHorizontal: 2,
  },
  nilaiBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: "center",
    minWidth: 24,
  },
  nilaiText: {
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
  },

  /* TABLE FOOTER */
  tableFooter: {
    flexDirection: "row",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderTopWidth: 2,
    justifyContent: "space-between",
  },
  footerLabel: {
    fontSize: 13,
    fontWeight: "bold",
  },
  footerValue: {
    fontSize: 13,
    fontWeight: "600",
  },

  /* EMPTY STATE */
  emptyContainer: {
    padding: 40,
    alignItems: "center",
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },

  /* LEGENDA */
  legendContainer: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
  },
  legendTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  legendRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
    minWidth: "45%",
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 2,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
  },

  /* REFRESH BUTTON */
  refreshButton: {
    paddingVertical: 12,
    borderRadius: 8,
    textAlign: "center",
    fontWeight: "600",
    fontSize: 14,
    marginBottom: 20,
    elevation: 2,
  },

  /* FOOTER */
  footer: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  footerText: {
    fontSize: 14,
    marginBottom: 5,
  },
  footerSubtext: {
    fontSize: 12,
    fontStyle: 'italic',
  },
});