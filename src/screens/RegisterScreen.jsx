import React, { useState } from "react";
import { Text, TouchableOpacity, Alert } from "react-native";
import { apiFetch } from "../services/api";
import { Page, Brand, Heading, Field, ActionButton, C } from "../components/UI";

export default function RegisterScreen({ navigation }) {
  const [nombre, setNombre] = useState("");
  const [matricula, setMatricula] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  async function register() {
    if (!nombre.trim() || !matricula.trim() || !email.trim() || !password) {
      Alert.alert("Faltan datos", "Completa todos los campos.");
      return;
    }
    if (password !== confirm) {
      Alert.alert("Contraseñas diferentes", "Verifica la confirmación de contraseña.");
      return;
    }

    try {
      setLoading(true);
      await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          nombre: nombre.trim(),
          matricula: matricula.trim(),
          email: email.trim(),
          password,
          rol: "USER",
        }),
      });
      Alert.alert("Registro exitoso", "Ahora puedes iniciar sesión.", [
        { text: "Continuar", onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert("No se pudo registrar", error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Page>
      <Brand />
      <Heading>Create Account</Heading>
      <Field label="Name" value={nombre} onChangeText={setNombre} placeholder="Full name" />
      <Field label="Student ID" value={matricula} onChangeText={setMatricula} placeholder="Student ID" />
      <Field label="Email" value={email} onChangeText={setEmail} placeholder="student@campus.edu" />
      <Field label="Password" value={password} onChangeText={setPassword} placeholder="Password" secureTextEntry />
      <Field label="Confirm Password" value={confirm} onChangeText={setConfirm} placeholder="Confirm password" secureTextEntry />
      <ActionButton title={loading ? "Creating..." : "Register"} onPress={register} disabled={loading} />
      <TouchableOpacity onPress={() => navigation.goBack()} style={{ alignItems: "center", marginTop: 18 }}>
        <Text style={{ color: C.muted, fontSize: 12 }}>Back to Login</Text>
      </TouchableOpacity>
    </Page>
  );
}
