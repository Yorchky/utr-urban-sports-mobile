
import React, { useState } from "react";
import {
  Text,
  Alert,
  ScrollView,
  View,
  StyleSheet,
} from "react-native";

import { apiFetch } from "../services/api";
import {
  Page,
  Brand,
  Heading,
  Field,
  ActionButton,
  Panel,
  C,
} from "../components/UI";

export default function RequestLoanScreen({ route, navigation }) {
  const item = route.params?.item || {};
  const name = item.nombre || item.name || "Equipment";
  const id = item.id || item._id;

  const max = Number(
    item.disponibles ??
    item.cantidadDisponible ??
    item.stockDisponible ??
    item.cantidad ??
    0
  );

  const [cantidad, setCantidad] = useState("1");
  const [cancha, setCancha] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    const qty = Number(cantidad);

    if (!Number.isInteger(qty) || qty < 1) {
      Alert.alert("Cantidad inválida", "Ingresa una cantidad entera válida.");
      return;
    }

    if (qty > max) {
      Alert.alert("Equipo insuficiente", `Solo hay ${max} disponibles.`);
      return;
    }

    if (!cancha.trim()) {
      Alert.alert(
        "Falta información",
        "Escribe la cancha o actividad."
      );
      return;
    }

    if (!id) {
      Alert.alert("Error", "Este equipo no tiene un ID válido.");
      return;
    }

    try {
      setLoading(true);

      await apiFetch("/api/sports/loans", {
        method: "POST",
        body: JSON.stringify({
          itemId: id,
          cantidad: qty,
          canchaOActividad: cancha.trim(),
        }),
      });

      Alert.alert(
        "Solicitud enviada",
        "Tu solicitud de préstamo fue registrada.",
        [
          {
            text: "Aceptar",
            onPress: () =>
              navigation.navigate("Main", { screen: "MyLoans" }),
          },
        ]
      );
    } catch (error) {
      Alert.alert("No se pudo solicitar", error.message);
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
        <Brand />

        <View style={styles.intro}>
          <View style={styles.tag}>
            <View style={styles.tagDot} />
            <Text style={styles.tagText}>SOLICITUD DE EQUIPO</Text>
          </View>

          <Heading subtitle="Completa los datos para solicitar material deportivo.">
            Solicitar préstamo
          </Heading>
        </View>

        <Panel>
          <View style={styles.equipmentCard}>
            <Text style={styles.cardLabel}>EQUIPO SELECCIONADO</Text>

            <Text style={styles.equipmentName}>{name}</Text>

            <View style={styles.availability}>
              <View
                style={[
                  styles.stockDot,
                  { backgroundColor: max > 0 ? C.green : C.danger },
                ]}
              />
              <Text
                style={[
                  styles.stockText,
                  { color: max > 0 ? C.green : C.danger },
                ]}
              >
                {max} unidades disponibles
              </Text>
            </View>
          </View>
        </Panel>

        <View style={styles.formCard}>
          <Text style={styles.formTitle}>DATOS DEL PRÉSTAMO</Text>
          <Text style={styles.formSubtitle}>
            Indica cuánto equipo necesitas y dónde lo utilizarás.
          </Text>

          <Field
            label="CANTIDAD"
            value={cantidad}
            onChangeText={setCantidad}
            placeholder="1"
            keyboardType="numeric"
          />

          <Field
            label="CANCHA / ACTIVIDAD"
            value={cancha}
            onChangeText={setCancha}
            placeholder="Ej. Cancha de basquetbol"
          />

          <View style={styles.note}>
            <Text style={styles.noteText}>
              La cantidad solicitada no puede superar las unidades disponibles.
            </Text>
          </View>

          <ActionButton
            title={loading ? "ENVIANDO SOLICITUD..." : "CONFIRMAR SOLICITUD"}
            onPress={submit}
            disabled={loading}
          />
        </View>

        <Text style={styles.footer}>
          UTR SPORTS // EQUIPMENT MANAGEMENT
        </Text>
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
    marginBottom: 16,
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

  equipmentCard: {
    paddingVertical: 3,
  },

  cardLabel: {
    color: C.muted,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
  },

  equipmentName: {
    color: C.white,
    fontSize: 20,
    fontWeight: "900",
    marginTop: 10,
  },

  availability: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },

  stockDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 7,
  },

  stockText: {
    fontSize: 12,
    fontWeight: "800",
  },

  formCard: {
    backgroundColor: C.panel,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    padding: 17,
    marginTop: 8,
  },

  formTitle: {
    color: C.white,
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 0.8,
  },

  formSubtitle: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
    marginBottom: 22,
  },

  note: {
    backgroundColor: C.redSoft,
    borderRadius: 8,
    padding: 11,
    marginBottom: 16,
  },

  noteText: {
    color: C.secondary,
    fontSize: 11,
    lineHeight: 17,
  },

  footer: {
    color: C.muted,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
    textAlign: "center",
    marginTop: 30,
    marginBottom: 15,
  },
});
