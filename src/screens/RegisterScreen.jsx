
import React, { useState } from "react";
import {
  Text,
  TouchableOpacity,
  Alert,
  View,
  StyleSheet,
  ScrollView,
} from "react-native";

import { apiFetch } from "../services/api";
import {
  Page,
  Brand,
  Heading,
  Field,
  ActionButton,
  C,
} from "../components/UI";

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
      Alert.alert(
        "Contraseñas diferentes",
        "Verifica la confirmación de contraseña."
      );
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
        {
          text: "Continuar",
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      Alert.alert("No se pudo registrar", error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
    >
      <Page>
        <View style={styles.content}>
          <Brand />

          <View style={styles.intro}>
            <View style={styles.tag}>
              <View style={styles.tagDot} />
              <Text style={styles.tagText}>ÚNETE A UTR</Text>
            </View>

            <Heading subtitle="Crea tu cuenta para acceder a los servicios deportivos.">
              Crear cuenta
            </Heading>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>REGISTRO DE USUARIO</Text>
            <Text style={styles.cardSubtitle}>
              Completa tus datos para continuar
            </Text>

            <Field
              label="NOMBRE COMPLETO"
              value={nombre}
              onChangeText={setNombre}
              placeholder="Escribe tu nombre"
            />

            <Field
              label="MATRÍCULA"
              value={matricula}
              onChangeText={setMatricula}
              placeholder="Tu matrícula estudiantil"
            />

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
              placeholder="Crea una contraseña"
              secureTextEntry
            />

            <Field
              label="CONFIRMAR CONTRASEÑA"
              value={confirm}
              onChangeText={setConfirm}
              placeholder="Repite tu contraseña"
              secureTextEntry
            />

            <ActionButton
              title={loading ? "CREANDO CUENTA..." : "CREAR CUENTA"}
              onPress={register}
              disabled={loading}
            />
          </View>

          <View style={styles.login}>
            <Text style={styles.loginText}>¿Ya tienes una cuenta?</Text>

            <TouchableOpacity
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Text style={styles.loginLink}> INICIAR SESIÓN</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.footer}>
            UTR SPORTS // EQUIPMENT MANAGEMENT
          </Text>
        </View>
      </Page>
    </ScrollView>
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
    paddingVertical: 20,
  },

  intro: {
    marginTop: 10,
  },

  tag: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: C.redSoft,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    marginBottom: 17,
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
    padding: 17,
    marginTop: 8,
  },

  cardTitle: {
    color: C.white,
    fontSize: 15,
    fontWeight: "900",
    letterSpacing: 0.8,
  },

  cardSubtitle: {
    color: C.muted,
    fontSize: 13,
    marginTop: 6,
    marginBottom: 22,
  },

  login: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 23,
  },

  loginText: {
    color: C.secondary,
    fontSize: 13,
  },

  loginLink: {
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
    marginTop: 30,
  },
});
