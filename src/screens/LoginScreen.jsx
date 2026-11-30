import React, { useState } from "react";
import { Text, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiFetch } from "../services/api";
import { Page, Brand, Heading, Field, ActionButton, C } from "../components/UI";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function login() {
    if (!email.trim() || !password) {
      Alert.alert("Faltan datos", "Escribe tu correo y contraseña.");
      return;
    }

    try {
      setLoading(true);
      const data = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), password }),
      });

      if (!data?.token) throw new Error("La API no devolvió un token de sesión.");

      await AsyncStorage.setItem("token", data.token);
      await AsyncStorage.setItem("user", JSON.stringify(data.user || {}));
      navigation.reset({ index: 0, routes: [{ name: "Main" }] });
    } catch (error) {
      Alert.alert("No se pudo iniciar sesión", error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Page>
        <Brand />
        <Heading>Login</Heading>
        <Field label="Email" value={email} onChangeText={setEmail} placeholder="student@campus.edu" />
        <Field label="Password" value={password} onChangeText={setPassword} placeholder="Password" secureTextEntry />
        <ActionButton title={loading ? "Loading..." : "Login"} onPress={login} disabled={loading} />
        <TouchableOpacity onPress={() => navigation.navigate("Register")} style={{ alignItems: "center", marginTop: 24 }}>
          <Text style={{ color: C.muted, fontSize: 12 }}>Create an account</Text>
        </TouchableOpacity>
      </Page>
    </KeyboardAvoidingView>
  );
}
