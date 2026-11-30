import React, { useState } from "react";
import { Text, TextInput, Alert, ScrollView } from "react-native";
import { apiFetch } from "../services/api";
import { Page, Brand, Heading, Field, ActionButton, Panel, C } from "../components/UI";

export default function RequestLoanScreen({ route, navigation }) {
  const item = route.params?.item || {};
  const name = item.nombre || item.name || "Equipment";
  const id = item.id || item._id;
  const max = Number(item.disponibles ?? item.cantidadDisponible ?? item.stockDisponible ?? item.cantidad ?? 0);

  const [cantidad, setCantidad] = useState("1");
  const [cancha, setCancha] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    const qty = Number(cantidad);
    if (!Number.isInteger(qty) || qty < 1) {
      Alert.alert("Quantity", "Enter a valid whole number.");
      return;
    }
    if (qty > max) {
      Alert.alert("Not enough equipment", `Only ${max} available.`);
      return;
    }
    if (!cancha.trim()) {
      Alert.alert("Missing information", "Enter the court or activity.");
      return;
    }
    if (!id) {
      Alert.alert("Error", "This equipment has no valid ID.");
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
Alert.alert("Request submitted", "Your loan request was registered.", [
  {
    text: "OK",
    onPress: () => navigation.navigate("Main", { screen: "MyLoans" }),
  },
]);
    } catch (error) {
      Alert.alert("Request failed", error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }}>
      <Page>
        <Brand />
        <Heading subtitle="Complete the information below">Request Loan</Heading>
        <Panel>
          <Text style={{ color: C.muted, fontSize: 11 }}>Equipment</Text>
          <Text style={{ color: "white", fontSize: 16, fontWeight: "700", marginTop: 5 }}>{name}</Text>
          <Text style={{ color: C.muted, fontSize: 11, marginTop: 5 }}>{max} available</Text>
        </Panel>
        <Field label="Quantity" value={cantidad} onChangeText={setCantidad} placeholder="1" keyboardType="numeric" />
        <Field label="Pickup court / Activity" value={cancha} onChangeText={setCancha} placeholder="Example: Basketball court" />
        <ActionButton title={loading ? "Submitting..." : "Submit Request"} onPress={submit} disabled={loading} />
      </Page>
    </ScrollView>
  );
}
