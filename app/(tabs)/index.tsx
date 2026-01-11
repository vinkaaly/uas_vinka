import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Animated,
  Appearance,
  useColorScheme,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getUserLoginStatus } from './_layout'; 
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

export default function HomeTab() {
  const router = useRouter();
  const isLoggedIn = getUserLoginStatus();
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  
  // State untuk dark mode manual
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isAutoMode, setIsAutoMode] = useState(true);
  const systemColorScheme = useColorScheme();

  // Load saved theme preference
  useEffect(() => {
    loadThemePreference();
  }, []);

  // Update theme based on auto mode
  useEffect(() => {
    if (isAutoMode) {
      setIsDarkMode(systemColorScheme === 'dark');
    }
  }, [systemColorScheme, isAutoMode]);

  const loadThemePreference = async () => {
    try {
      const savedMode = await AsyncStorage.getItem('darkMode');
      const savedAutoMode = await AsyncStorage.getItem('autoDarkMode');
      
      if (savedMode !== null) {
        setIsDarkMode(savedMode === 'true');
      }
      if (savedAutoMode !== null) {
        setIsAutoMode(savedAutoMode === 'true');
      }
    } catch (error) {
      console.log('Error loading theme:', error);
    }
  };

  const saveThemePreference = async (darkMode: boolean, autoMode: boolean) => {
    try {
      await AsyncStorage.setItem('darkMode', darkMode.toString());
      await AsyncStorage.setItem('autoDarkMode', autoMode.toString());
    } catch (error) {
      console.log('Error saving theme:', error);
    }
  };

  const toggleDarkMode = () => {
    const newDarkMode = !isDarkMode;
    setIsDarkMode(newDarkMode);
    setIsAutoMode(false);
    saveThemePreference(newDarkMode, false);
  };

  const toggleAutoMode = () => {
    const newAutoMode = !isAutoMode;
    setIsAutoMode(newAutoMode);
    if (newAutoMode) {
      setIsDarkMode(systemColorScheme === 'dark');
    }
    saveThemePreference(isDarkMode, newAutoMode);
  };

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  // Color constants untuk dark mode
  const colors = {
    light: {
      background: '#f8f9fa',
      cardBackground: '#FFFFFF',
      headerBackground: '#FFFFFF',
      textPrimary: '#333333',
      textSecondary: '#666666',
      textTertiary: '#999999',
      primary: '#4A90E2',
      success: '#28a745',
      warning: '#ffc107',
      danger: '#dc3545',
      border: '#e9ecef',
      shadow: '#000000',
      statusBgSuccess: '#d4edda',
      statusBgWarning: '#fff3cd',
      iconBg1: '#e3f2fd',
      iconBg2: '#e8f5e8',
      iconBg3: '#fff3cd',
      iconBg4: '#f8d7da',
      toggleBg: '#e9ecef',
      toggleActive: '#4A90E2',
    },
    dark: {
      background: '#121212',
      cardBackground: '#1e1e1e',
      headerBackground: '#1e1e1e',
      textPrimary: '#FFFFFF',
      textSecondary: '#B0B0B0',
      textTertiary: '#808080',
      primary: '#64B5F6',
      success: '#4CAF50',
      warning: '#FFB74D',
      danger: '#E57373',
      border: '#2d2d2d',
      shadow: '#000000',
      statusBgSuccess: '#1B3C1F',
      statusBgWarning: '#423A1E',
      iconBg1: '#0D47A1',
      iconBg2: '#1B5E20',
      iconBg3: '#FF6F00',
      iconBg4: '#B71C1C',
      toggleBg: '#2d2d2d',
      toggleActive: '#64B5F6',
    }
  };

  const theme = isDarkMode ? colors.dark : colors.light;

  return (
    <ScrollView 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.scrollContainer,
        { backgroundColor: theme.background }
      ]}
    >
      {/* Header Section */}
      <View style={[
        styles.header,
        { 
          backgroundColor: theme.headerBackground,
          borderBottomColor: theme.border 
        }
      ]}>
        <View style={styles.headerBackground}>
          <View style={[
            styles.circlePattern1, 
            { backgroundColor: isDarkMode ? '#0D47A1' : '#e3f2fd', opacity: isDarkMode ? 0.3 : 0.5 }
          ]} />
          <View style={[
            styles.circlePattern2, 
            { backgroundColor: isDarkMode ? '#1B5E20' : '#e8f5e8', opacity: isDarkMode ? 0.3 : 0.5 }
          ]} />
        </View>
        
        {/* Dark Mode Toggle Button */}
        <View style={styles.darkModeToggleContainer}>
          <TouchableOpacity 
            style={styles.darkModeButton}
            onPress={toggleDarkMode}
          >
            <View style={[
              styles.darkModeIconContainer,
              { backgroundColor: isDarkMode ? theme.toggleBg : theme.primary }
            ]}>
              <Ionicons 
                name={isDarkMode ? "moon" : "sunny"} 
                size={20} 
                color={isDarkMode ? "#B0B0B0" : "#FFF"} 
              />
            </View>
            <Text style={[styles.darkModeButtonText, { color: theme.textPrimary }]}>
              {isDarkMode ? "Dark" : "Light"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.autoModeButton}
            onPress={toggleAutoMode}
          >
            <View style={[
              styles.autoModeIconContainer,
              { backgroundColor: isAutoMode ? theme.primary : theme.toggleBg }
            ]}>
              <Ionicons 
                name="contrast" 
                size={18} 
                color={isAutoMode ? "#FFF" : theme.textSecondary} 
              />
            </View>
            <Text style={[styles.autoModeText, { color: theme.textSecondary }]}>
              Auto
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.logoContainer}>
          <View style={[
            styles.logoCircle, 
            { 
              backgroundColor: isDarkMode ? '#0D47A1' : '#e3f2fd',
              borderColor: theme.primary
            }
          ]}>
            <Ionicons name="school" size={70} color={theme.primary} />
          </View>
          <View style={[
            styles.logoBadge, 
            { backgroundColor: theme.success }
          ]}>
            <Ionicons name="shield-checkmark" size={16} color="#FFF" />
          </View>
        </View>
        
        <Text style={[styles.appName, { color: theme.textPrimary }]}>
          SIAKAD MAHASISWA
        </Text>
        <Text style={[styles.tagline, { color: theme.textSecondary }]}>
          Sistem Informasi Akademik Terpadu
        </Text>
        <View style={[
          styles.verifiedBadge, 
          { backgroundColor: isDarkMode ? '#1B5E20' : '#e8f5e8' }
        ]}>
          <Ionicons name="checkmark-circle" size={16} color={theme.success} />
          <Text style={[styles.verifiedText, { color: theme.success }]}>
            Sistem Terverifikasi
          </Text>
        </View>
      </View>

      {/* Status Login Card */}
      <Animated.View 
        style={[
          styles.statusCard, 
          { 
            opacity: fadeAnim,
            backgroundColor: theme.cardBackground,
            shadowColor: theme.shadow
          }
        ]}
      >
        <View style={[
          styles.statusIndicator, 
          { backgroundColor: isLoggedIn ? theme.statusBgSuccess : theme.statusBgWarning }
        ]}>
          <Ionicons 
            name={isLoggedIn ? "checkmark-circle" : "information-circle"} 
            size={28} 
            color={isLoggedIn ? theme.success : theme.warning} 
          />
        </View>
        <View style={styles.statusContent}>
          <Text style={[styles.statusTitle, { color: theme.textPrimary }]}>
            {isLoggedIn ? "Anda Telah Login" : "Status Login"}
          </Text>
          <Text style={[styles.statusMessage, { color: theme.textSecondary }]}>
            {isLoggedIn 
              ? "Selamat datang kembali! Akses semua fitur tersedia."
              : "Login untuk mengakses fitur lengkap dashboard dan KHS."}
          </Text>
        </View>
        {!isLoggedIn && (
          <TouchableOpacity 
            style={[styles.loginCta, { backgroundColor: theme.primary }]}
            onPress={() => router.push('/(tabs)/login')}
          >
            <Text style={styles.loginCtaText}>Login</Text>
          </TouchableOpacity>
        )}
      </Animated.View>


      {/* Main Actions Section */}
      <View style={styles.sectionContainer}>
        <Text style={[styles.sectionTitle, { color: theme.textPrimary, marginBottom: 25 }]}>
          Selamat Datang
        </Text>
        
        {/* Dashboard Action Card */}
        <TouchableOpacity 
          style={[
            styles.mainActionCard,
            { 
              backgroundColor: theme.cardBackground,
              borderColor: theme.border
            }
          ]}
          onPress={() => {
            if (isLoggedIn) {
              router.push('/(tabs)/dashboard');
            } else {
              router.push('/(tabs)/login');
            }
          }}
          activeOpacity={0.9}
        >
          <View style={styles.mainActionContent}>
            <View style={[
              styles.mainActionIcon,
              { backgroundColor: isDarkMode ? theme.iconBg1 : '#e3f2fd' }
            ]}>
              <Ionicons name="bar-chart" size={36} color={theme.primary} />
            </View>
            <View style={styles.mainActionTextContainer}>
              <Text style={[styles.mainActionTitle, { color: theme.textPrimary }]}>
                Dashboard Akademik
              </Text>
              <Text style={[styles.mainActionDesc, { color: theme.textSecondary }]}>
                Pantau statistik dan progress studi Anda
              </Text>
            </View>
            {!isLoggedIn ? (
              <View style={styles.mainActionLock}>
                <Ionicons name="lock-closed" size={20} color={theme.danger} />
              </View>
            ) : (
              <Ionicons name="chevron-forward" size={24} color={theme.textTertiary} />
            )}
          </View>
        </TouchableOpacity>

        {/* KHS Action Card */}
        <TouchableOpacity 
          style={[
            styles.mainActionCard,
            { 
              backgroundColor: theme.cardBackground,
              borderColor: theme.border
            }
          ]}
          onPress={() => {
            if (isLoggedIn) {
              router.push('/(tabs)/khs');
            } else {
              router.push('/(tabs)/login');
            }
          }}
          activeOpacity={0.9}
        >
          <View style={styles.mainActionContent}>
            <View style={[
              styles.mainActionIcon,
              { backgroundColor: isDarkMode ? theme.iconBg2 : '#e8f5e8' }
            ]}>
              <Ionicons name="document-text" size={36} color={theme.success} />
            </View>
            <View style={styles.mainActionTextContainer}>
              <Text style={[styles.mainActionTitle, { color: theme.textPrimary }]}>
                Kartu Hasil Studi (KHS)
              </Text>
              <Text style={[styles.mainActionDesc, { color: theme.textSecondary }]}>
                Lihat nilai dan transkrip akademik
              </Text>
            </View>
            {!isLoggedIn ? (
              <View style={styles.mainActionLock}>
                <Ionicons name="lock-closed" size={20} color={theme.danger} />
              </View>
            ) : (
              <Ionicons name="chevron-forward" size={24} color={theme.textTertiary} />
            )}
          </View>
        </TouchableOpacity>

        {/* Direct Login Card */}
        <TouchableOpacity 
          style={[
            styles.mainActionCard,
            { 
              backgroundColor: theme.cardBackground,
              borderColor: theme.border
            }
          ]}
          onPress={() => router.push('/(tabs)/login')}
          activeOpacity={0.9}
        >
          <View style={styles.mainActionContent}>
            <View style={[
              styles.mainActionIcon,
              { backgroundColor: isDarkMode ? theme.iconBg3 : '#fff3cd' }
            ]}>
              <Ionicons name="log-in" size={36} color={theme.warning} />
            </View>
            <View style={styles.mainActionTextContainer}>
              <Text style={[styles.mainActionTitle, { color: theme.textPrimary }]}>
                Login / Register
              </Text>
              <Text style={[styles.mainActionDesc, { color: theme.textSecondary }]}>
                Masuk atau daftar akun mahasiswa
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={theme.textTertiary} />
          </View>
        </TouchableOpacity>
      </View>

      {/* System Status Section */}
      <View style={styles.sectionContainer}>
        <Text style={[styles.sectionTitle, { color: theme.textPrimary, marginBottom: 20 }]}>
          Status Sistem
        </Text>
        
        <View style={[
          styles.statusGrid,
          { backgroundColor: theme.cardBackground }
        ]}>
          <View style={styles.statusItem}>
            <Ionicons name="server" size={24} color={theme.success} />
            <Text style={[styles.statusItemTitle, { color: theme.textPrimary }]}>
              Server
            </Text>
            <View style={[styles.statusBadge, { backgroundColor: '#28a745' }]}>
              <Text style={styles.statusBadgeText}>Online</Text>
            </View>
          </View>
          
          <View style={styles.statusDivider} />
          
          <View style={styles.statusItem}>
            <Ionicons name="time" size={24} color={theme.primary} />
            <Text style={[styles.statusItemTitle, { color: theme.textPrimary }]}>
              Uptime
            </Text>
            <Text style={[styles.statusItemValue, { color: theme.textSecondary }]}>
              99.8%
            </Text>
          </View>
          
          <View style={styles.statusDivider} />
          
          <View style={styles.statusItem}>
            <Ionicons name="people" size={24} color={theme.warning} />
            <Text style={[styles.statusItemTitle, { color: theme.textPrimary }]}>
              Pengguna
            </Text>
            <Text style={[styles.statusItemValue, { color: theme.textSecondary }]}>
              1,250+
            </Text>
          </View>
        </View>
      </View>

      {/* Login Prompt (Hanya tampil jika belum login) */}
      {!isLoggedIn && (
        <View style={[
          styles.loginPrompt,
          { backgroundColor: isDarkMode ? '#0D47A1' : '#e3f2fd' }
        ]}>
          <View style={styles.loginPromptHeader}>
            <Ionicons name="lock-open" size={32} color={theme.primary} />
            <Text style={[styles.loginPromptTitle, { color: theme.textPrimary }]}>
              Akses Penuh Menunggu Anda
            </Text>
          </View>
          <Text style={[styles.loginPromptMessage, { color: theme.textSecondary }]}>
            Login sekarang untuk membuka semua fitur lengkap termasuk Dashboard dan KHS dengan akses real-time
          </Text>
          <TouchableOpacity
            style={[styles.loginPromptButton, { backgroundColor: theme.primary }]}
            onPress={() => router.push('/(tabs)/login')}
            activeOpacity={0.9}
          >
            <Ionicons name="log-in" size={20} color="#FFF" />
            <Text style={styles.loginPromptButtonText}>LOGIN SEKARANG</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Footer */}
      <View style={[
        styles.footer,
        { 
          backgroundColor: theme.cardBackground,
          borderTopColor: theme.border 
        }
      ]}>
        <View style={styles.footerLogo}>
          <Ionicons name="school" size={24} color={theme.primary} />
          <Text style={[styles.footerAppName, { color: theme.textPrimary }]}>
            SIAKAD
          </Text>
        </View>
        <Text style={[styles.footerTagline, { color: theme.textSecondary }]}>
          Sistem Informasi Akademik Terpercaya
        </Text>
        <View style={[styles.footerInfo, { borderTopColor: theme.border }]}>
          <Text style={[styles.developer, { color: theme.textSecondary }]}>
            Dikembangkan oleh Vinka
          </Text>
          <View style={styles.footerMeta}>
            <Text style={[styles.version, { color: theme.textTertiary }]}>
              v1.0.0
            </Text>
            <View style={[styles.dot, { backgroundColor: theme.border }]} />
            <Text style={[styles.update, { color: theme.textTertiary }]}>
              2025
            </Text>
            <View style={[styles.dot, { backgroundColor: theme.border }]} />
            <View style={styles.currentThemeBadge}>
              <Ionicons 
                name={isDarkMode ? "moon" : "sunny"} 
                size={10} 
                color={theme.textTertiary} 
              />
              <Text style={[styles.themeBadgeText, { color: theme.textTertiary }]}>
                {isDarkMode ? "Dark" : "Light"}
              </Text>
            </View>
          </View>
          <Text style={[styles.copyright, { color: theme.textTertiary }]}>
            © 2025 SIAKAD Mahasiswa. All rights reserved.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 40,
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    position: 'relative',
    marginBottom: 20,
  },
  headerBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  circlePattern1: {
    position: 'absolute',
    top: 20,
    left: 20,
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  circlePattern2: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  darkModeToggleContainer: {
    position: 'absolute',
    top: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  darkModeButton: {
    alignItems: 'center',
    padding: 6,
  },
  darkModeIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  darkModeButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  autoModeButton: {
    alignItems: 'center',
    padding: 6,
  },
  autoModeIconContainer: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  autoModeText: {
    fontSize: 11,
  },
  logoContainer: {
    position: 'relative',
    marginTop: 20,
    marginBottom: 20,
  },
  logoCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
  },
  logoBadge: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  appName: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  tagline: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 12,
    fontWeight: '500',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  verifiedText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  statusCard: {
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    marginBottom: 30,
  },
  statusIndicator: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  statusContent: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statusMessage: {
    fontSize: 14,
    lineHeight: 20,
  },
  loginCta: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 15,
  },
  loginCtaText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 14,
  },
  sectionContainer: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  themeSettingsCard: {
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  themeSettingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  themeSettingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  themeSettingIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  themeSettingTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  themeSettingDesc: {
    fontSize: 13,
    lineHeight: 16,
  },
  themeToggle: {
    width: 48,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  themeToggleThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
  },
  themeDivider: {
    height: 1,
    backgroundColor: '#e9ecef',
    marginVertical: 20,
  },
  currentThemeInfo: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  currentThemeText: {
    fontSize: 14,
    marginBottom: 4,
  },
  systemThemeText: {
    fontSize: 12,
  },
  mainActionCard: {
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  mainActionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mainActionIcon: {
    width: 60,
    height: 60,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  mainActionTextContainer: {
    flex: 1,
  },
  mainActionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  mainActionDesc: {
    fontSize: 14,
    lineHeight: 18,
  },
  mainActionLock: {
    marginLeft: 10,
  },
  statusGrid: {
    flexDirection: 'row',
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  statusItem: {
    flex: 1,
    alignItems: 'center',
  },
  statusItemTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 8,
    marginBottom: 6,
  },
  statusItemValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 4,
  },
  statusBadgeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  statusDivider: {
    width: 1,
    backgroundColor: '#e9ecef',
    marginHorizontal: 15,
  },
  loginPrompt: {
    marginHorizontal: 20,
    marginBottom: 30,
    borderRadius: 20,
    padding: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  loginPromptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  loginPromptTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  loginPromptMessage: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },
  loginPromptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 15,
    shadowColor: '#4A90E2',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  loginPromptButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  footer: {
    paddingTop: 30,
    paddingBottom: 40,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  footerLogo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  footerAppName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  footerTagline: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    paddingHorizontal: 20,
    lineHeight: 20,
  },
  footerInfo: {
    alignItems: 'center',
    paddingTop: 20,
    borderTopWidth: 1,
    width: '100%',
  },
  developer: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  footerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  version: {
    fontSize: 12,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginHorizontal: 8,
  },
  update: {
    fontSize: 12,
  },
  currentThemeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.05)',
    gap: 4,
  },
  themeBadgeText: {
    fontSize: 11,
    fontWeight: '500',
  },
  copyright: {
    fontSize: 12,
  },
});