
import React, { useEffect, useState } from "react";
import {
  Text,
  View,
  StyleSheet,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  Page,
  Brand,
  Heading,
  Panel,
  ActionButton,
  C,
} from "../components/UI";

export default function AccountScreen({ navigation }) {
  const [user, setUser] = useState({});

  useEffect(() => {
    AsyncStorage.getItem("user").then(value => {
      if (value) setUser(JSON.parse(value));
    });
  }, []);

  async function logout() {
    await AsyncStorage.multiRemove(["token", "user"]);

    navigation.getParent()?.reset({
      index: 0,
      routes: [{ name: "Login" }],
    });
  }

  const initials = (user.nombre || "UTR")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(word => word.charAt(0).toUpperCase())
    .join("");

  return (
    <Page>
      <Brand />

      <View style={styles.intro}>
        <View style={styles.tag}>
          <View style={styles.tagDot} />
          <Text style={styles.tagText}>PERFIL DE USUARIO</Text>
        </View>

        <Heading subtitle="Consulta tu información y administra tu sesión.">
          Mi cuenta
        </Heading>
      </View>

      <Panel>
        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>

          <Text style={styles.name}>
            {user.nombre || "Usuario UTR Sports"}
          </Text>

          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>
              {(user.rol || "USER").toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.separator} />

        <Text style={styles.sectionTitle}>INFORMACIÓN PERSONAL</Text>

        <View style={styles.infoBlock}>
          <Text style={styles.infoLabel}>CORREO ELECTRÓNICO</Text>
          <Text style={styles.infoValue}>
            {user.email || "Sin correo disponible"}
          </Text>
        </View>

        <View style={styles.infoBlock}>
          <Text style={styles.infoLabel}>MATRÍCULA</Text>
          <Text style={styles.infoValue}>
            {user.matricula || "—"}
          </Text>
        </View>

        <View style={styles.infoBlock}>
          <Text style={styles.infoLabel}>ROL DE CUENTA</Text>
          <Text style={styles.infoValue}>
            {user.rol || "USER"}
          </Text>
        </View>
      </Panel>

      <View style={styles.session}>
        <Text style={styles.sessionTitle}>SESIÓN</Text>
        <Text style={styles.sessionDescription}>
          Cierra tu sesión de forma segura en este dispositivo.
        </Text>

        <ActionButton
          title="CERRAR SESIÓN"
          onPress={logout}
        />
      </View>

      <Text style={styles.footer}>
        UTR SPORTS // EQUIPMENT MANAGEMENT
      </Text>
    </Page>
  );
}

const styles = StyleSheet.create({
  intro: {
    marginTop: 8,
  },

  tag: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: C.redSoft,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    marginBottom: 15,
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

  profile: {
    alignItems: "center",
    paddingVertical: 12,
  },

  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: C.redSoft,
    borderWidth: 2,
    borderColor: C.red,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  avatarText: {
    color: C.white,
    fontSize: 24,
    fontWeight: "900",
  },

  name: {
    color: C.white,
    fontSize: 19,
    fontWeight: "900",
    textAlign: "center",
  },

  roleBadge: {
    backgroundColor: C.redSoft,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 10,
  },

  roleText: {
    color: C.redHover,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
  },

  separator: {
    height: 1,
    backgroundColor: C.border,
    marginVertical: 20,
  },

  sectionTitle: {
    color: C.white,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1,
    marginBottom: 17,
  },

  infoBlock: {
    marginBottom: 17,
  },

  infoLabel: {
    color: C.muted,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.8,
    marginBottom: 6,
  },

  infoValue: {
    color: C.secondary,
    fontSize: 14,
    fontWeight: "600",
  },

  session: {
    backgroundColor: C.panel,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    padding: 16,
    marginTop: 5,
  },

  sessionTitle: {
    color: C.white,
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 0.8,
  },

  sessionDescription: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 7,
    marginBottom: 12,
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
