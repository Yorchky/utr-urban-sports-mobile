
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

function MainTabs({ isAdmin }) {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#191919",
          borderTopColor: "#343434",
          height: 58,
          paddingBottom: 7
        },
        tabBarActiveTintColor: "#FFFFFF",
        tabBarInactiveTintColor: "#777777",
        tabBarLabelStyle: { fontSize: 10 }
      }}
    >
      <Tab.Screen name="Inventory" component={InventoryScreen} />
      <Tab.Screen
        name="MyLoans"
        component={MyLoansScreen}
        options={{ title: "My Loans" }}
      />
      {isAdmin && (
        <Tab.Screen
          name="Admin"
          component={AdminScreen}
          options={{ title: "Admin" }}
        />
      )}
      <Tab.Screen name="Account" component={AccountScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const [initialRoute, setInitialRoute] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    async function loadSession() {
      try {
        const token = await AsyncStorage.getItem("token");
        const storedUser = await AsyncStorage.getItem("user");
        const user = storedUser ? JSON.parse(storedUser) : {};

        setIsAdmin(user.rol === "ADMIN");
        setInitialRoute(token ? "Main" : "Login");
      } catch {
        setInitialRoute("Login");
      }
    }

    loadSession();
  }, []);

  if (!initialRoute) {
    return (
      <View style={{
        flex: 1,
        backgroundColor: C.bg,
        justifyContent: "center",
        alignItems: "center"
      }}>
        <ActivityIndicator color={C.red} size="large" />
        <Text style={{ color: "white", marginTop: 12 }}>UTR SPORTS</Text>
      </View>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName={initialRoute}
      screenOptions={{
        headerStyle: { backgroundColor: C.bg },
        headerTintColor: "white",
        contentStyle: { backgroundColor: C.bg }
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
      <Stack.Screen name="Main" options={{ headerShown: false }}>
        {props => <MainTabs {...props} isAdmin={isAdmin} />}
      </Stack.Screen>
      <Stack.Screen
        name="RequestLoan"
        component={RequestLoanScreen}
        options={{ title: "Request Loan" }}
      />
    </Stack.Navigator>
  );
}
