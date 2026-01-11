import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";
import { View, Switch } from "react-native";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { Ionicons } from "@expo/vector-icons";
import { Slot, useRouter, useSegments } from "expo-router";

import Dashboard from "./dashboard";
import KHS from "./khs";
import Login from "./login";
import Profile from "./profile";
import Tugas from "./tugas";

// ================= AUTH CONTEXT =================
const AuthContext = createContext<any>(null);

let loginStatus = false;

export function getUserLoginStatus() {
  return loginStatus;
}

export function useAuth() {
  return useContext(AuthContext);
}

// ================= LAYOUT =================
export default function Layout() {
  const [isLoggedIn, setIsLoggedIn] = useState(loginStatus);
  const [darkMode, setDarkMode] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    loginStatus = isLoggedIn;
  }, [isLoggedIn]);

  useEffect(() => {
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!isReady) return;

    const current = segments?.[segments.length - 1] || "";
    const restricted = ["dashboard", "khs", "profile", "tugas"].includes(current);

    if (!isLoggedIn && restricted) {
      router.replace("/login");
    }
  }, [segments, isLoggedIn, isReady]);

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        setIsLoggedIn,
        darkMode,
        setDarkMode,
      }}
    >
      {isLoggedIn ? <MainDrawer /> : <Slot />}
    </AuthContext.Provider>
  );
}

// ================= DRAWER =================
function MainDrawer() {
  const { setIsLoggedIn, darkMode, setDarkMode } = useAuth();
  const router = useRouter();
  const Drawer = createDrawerNavigator();

  const theme = {
    bg: darkMode ? "#121212" : "#fff",
    text: darkMode ? "#fff" : "#000",
    primary: darkMode ? "#1f6feb" : "#007bff",
  };

  return (
    <Drawer.Navigator
      screenOptions={{
        drawerStyle: { backgroundColor: theme.bg },
        drawerActiveTintColor: theme.primary,
        drawerInactiveTintColor: theme.text,
        headerStyle: { backgroundColor: theme.primary },
        headerTintColor: "#fff",
        drawerLabelStyle: { fontSize: 15, fontWeight: "500" },
      }}
    >
      <Drawer.Screen
        name="dashboard"
        component={Dashboard}
        options={{
          title: "Dashboard",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="speedometer" size={size} color={color} />
          ),
        }}
      />

      <Drawer.Screen
        name="profile"
        component={Profile}
        options={{
          title: "Profil",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />

      <Drawer.Screen
        name="tugas"
        component={Tugas}
        options={{
          title: "Tugas",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="clipboard" size={size} color={color} />
          ),
        }}
      />

      <Drawer.Screen
        name="khs"
        component={KHS}
        options={{
          title: "KHS",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="school" size={size} color={color} />
          ),
        }}
      />

      {/* ===== DARK MODE TOGGLE ===== */}
      <Drawer.Screen
        name="darkmode"
        component={() => null}
        options={{
          title: "Dark Mode",
          drawerIcon: ({ color, size }) => (
            <Ionicons
              name={darkMode ? "moon" : "sunny"}
              size={size}
              color={color}
            />
          ),
          drawerItemStyle: { height: 60 },
          drawerLabel: () => (
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                flex: 1,
              }}
            >
              <Switch
                value={darkMode}
                onValueChange={() => setDarkMode(!darkMode)}
              />
            </View>
          ),
        }}
        listeners={{
          drawerItemPress: (e) => e.preventDefault(),
        }}
      />

      {/* ===== LOGOUT ===== */}
      <Drawer.Screen
        name="logout"
        component={Login}
        options={{
          title: "Logout",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="log-out" size={size} color={color} />
          ),
        }}
        listeners={{
          drawerItemPress: (e) => {
            e.preventDefault();
            setIsLoggedIn(false);
            loginStatus = false;
            router.replace("/login");
          },
        }}
      />
    </Drawer.Navigator>
  );
}
