
import React, { useEffect, useState } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import InventoryScreen from "../screens/InventoryScreen";
import RequestLoanScreen from "../screens/RequestLoanScreen";
import MyLoansScreen from "../screens/MyLoansScreen";
import AccountScreen from "../screens/AccountScreen";
import AdminScreen from "../screens/AdminScreen";

import { C } from "../components/UI";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function LoadingScreen({ message = "Cargando..." }) {
  return (
    <View style={{
      flex: 1,
      backgroundColor: C.bg,
      justifyContent: "center",
      alignItems: "center"
    }}>
      <Text style={{
        color: C.white,
        fontSize: 18,
        fontWeight: "900",
        letterSpacing: 2,
        marginBottom: 18
      }}>
        UTR SPORTS
      </Text>

      <ActivityIndicator color={C.red} size="large" />

      <Text style={{
        color: C.muted,
        fontSize: 12,
        marginTop: 12
      }}>
        {message}
      </Text>
    </View>
  );
}

function MainTabs() {
  const [isAdmin, setIsAdmin] = useState(null);

  useEffect(() => {
    async function loadRole() {
      try {
        const storedUser = await AsyncStorage.getItem("user");
        const user = storedUser ? JSON.parse(storedUser) : {};

        setIsAdmin(
          String(user?.rol || user?.role || "").toUpperCase() === "ADMIN"
        );
      } catch {
        setIsAdmin(false);
      }
    }

    loadRole();
  }, []);

  if (isAdmin === null) {
    return <LoadingScreen />;
  }

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,

        tabBarStyle: {
          backgroundColor: C.panel,
          borderTopColor: C.border,
          borderTopWidth: 1,
          height: 68,
          paddingBottom: 9,
          paddingTop: 8,
          elevation: 12,
        },

        tabBarActiveTintColor: C.redHover,
        tabBarInactiveTintColor: C.muted,

        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "800",
          letterSpacing: 0.2,
        },

        tabBarHideOnKeyboard: true,
      }}
    >
      <Tab.Screen
        name="Inventory"
        component={InventoryScreen}
        options={{
          title: "Inventario",
          tabBarLabel: "Inventario",
        }}
      />

      {isAdmin ? (
        <Tab.Screen
          name="Admin"
          component={AdminScreen}
          options={{
            title: "Administración",
            tabBarLabel: "Admin",
          }}
        />
      ) : (
        <Tab.Screen
          name="MyLoans"
          component={MyLoansScreen}
          options={{
            title: "Mis préstamos",
            tabBarLabel: "Préstamos",
          }}
        />
      )}

      <Tab.Screen
        name="Account"
        component={AccountScreen}
        options={{
          title: "Mi cuenta",
          tabBarLabel: "Mi cuenta",
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const [initialRoute, setInitialRoute] = useState(null);

  useEffect(() => {
    async function loadSession() {
      try {
        const token = await AsyncStorage.getItem("token");
        setInitialRoute(token ? "Main" : "Login");
      } catch {
        setInitialRoute("Login");
      }
    }

    loadSession();
  }, []);

  if (!initialRoute) {
    return <LoadingScreen message="Preparando aplicación..." />;
  }

  return (
    <Stack.Navigator
      initialRouteName={initialRoute}
      screenOptions={{
        headerStyle: {
          backgroundColor: C.panel,
        },

        headerTintColor: C.white,

        headerTitleStyle: {
          fontWeight: "900",
          fontSize: 16,
        },

        headerShadowVisible: false,

        contentStyle: {
          backgroundColor: C.bg,
        },
      }}
    >
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Main"
        component={MainTabs}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="RequestLoan"
        component={RequestLoanScreen}
        options={{
          title: "Solicitar préstamo",
          headerStyle: {
            backgroundColor: C.panel,
          },
          headerTintColor: C.white,
          headerTitleStyle: {
            fontWeight: "900",
          },
          headerShadowVisible: false,
        }}
      />
    </Stack.Navigator>
  );
}
