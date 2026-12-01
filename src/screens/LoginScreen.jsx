
import React, { useState } from "react";
import {
  Text,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  View,
  StyleSheet,
  ScrollView,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiFetch } from "../services/api";
import {
  Page,
  Brand,
  Heading,
  Field,
  ActionButton,
  C,
} from "../components/UI";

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
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      if (!data?.token) {
        throw new Error("La API no devolvió un token de sesión.");
      }

      await AsyncStorage.setItem("token", data.token);
      await AsyncStorage.setItem("user", JSON.stringify(data.user || {}));

      navigation.reset({
        index: 0,
        routes: [{ name: "Main" }],
      });
    } catch (error) {
      Alert.alert("No se pudo iniciar sesión", error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <Page>
          <View style={styles.content}>
            <Brand />

            <View style={styles.intro}>
              <View style={styles.tag}>
                <View style={styles.tagDot} />
                <Text style={styles.tagText}>URBAN SPORTS</Text>
              </View>

              <Heading subtitle="Accede a tu cuenta y continúa con tu actividad deportiva.">
                Bienvenido
              </Heading>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>INICIAR SESIÓN</Text>
              <Text style={styles.cardSubtitle}>
                Ingresa tus datos para continuar
              </Text>

              <View style={styles.form}>
                <Field
                  label="CORREO ELECTRÓNICO"
                  value={email}
                  onChangeText={setEmail}
                  placeholder="stID@utr.edu.mx"
                  keyboardType="email-address"
                />

                <Field
                  label="CONTRASEÑA"
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Escribe tu contraseña"
                  secureTextEntry
                />

                <ActionButton
                  title={loading ? "Iniciando..." : "ENTRAR"}
                  onPress={login}
                  disabled={loading}
                />
              </View>
            </View>

            <View style={styles.register}>
              <Text style={styles.registerText}>
                ¿Aún no tienes cuenta?
              </Text>

              <TouchableOpacity
                onPress={() => navigation.navigate("Register")}
                activeOpacity={0.7}
              >
                <Text style={styles.registerLink}> REGÍSTRATE</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.footer}>
              UTR SPORTS // EQUIPMENT MANAGEMENT
            </Text>
          </View>
        </Page>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
  },

  scroll: {
    flexGrow: 1,
  },

  content: {
    flex: 1,
    justifyContent: "center",
    paddingVertical: 30,
  },

  intro: {
    marginTop: 12,
  },

  tag: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: C.redSoft,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    marginBottom: 18,
  },

  tagDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: C.red,
    marginRight: 7,
  },

  tagText: {
    color: C.redHover,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
  },

  card: {
    backgroundColor: C.panel,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
    padding: 19,
    marginTop: 10,
  },

  cardTitle: {
    color: C.white,
    fontSize: 16,
    fontWeight: "900",
    letterSpacing: 1,
  },

  cardSubtitle: {
    color: C.muted,
    fontSize: 13,
    marginTop: 6,
    marginBottom: 23,
  },

  form: {
    width: "100%",
  },

  register: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 25,
  },

  registerText: {
    color: C.secondary,
    fontSize: 13,
  },

  registerLink: {
    color: C.redHover,
    fontSize: 13,
    fontWeight: "900",
  },

  footer: {
    color: C.muted,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
    textAlign: "center",
    marginTop: 35,
  },
});
