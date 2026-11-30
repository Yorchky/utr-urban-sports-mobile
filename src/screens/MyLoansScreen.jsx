import React, { useCallback, useEffect, useState } from "react";
import { View, Text, FlatList, Alert, ActivityIndicator, TouchableOpacity } from "react-native";
import { apiFetch, getArray } from "../services/api";
import { Page, Brand, Heading, Panel, C } from "../components/UI";

export default function MyLoansScreen() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("Todos");

  const loadLoans = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiFetch("/api/sports/loans");
      setLoans(getArray(data));
    } catch (error) {
      Alert.alert("My Loans", error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadLoans(); }, [loadLoans]);

  const filtered = loans.filter(loan => {
    const status = String(loan.estado || loan.estatus || loan.status || "").toUpperCase();
    if (filter === "Activos") return status === "ACTIVO";
    if (filter === "Finalizados") return status === "FINALIZADO";
    return true;
  });

  return (
    <Page>
      <Brand />
      <Heading subtitle="Review your current and previous requests">My Loans</Heading>
      <View style={{ flexDirection: "row", marginBottom: 18 }}>
        {["Todos", "Activos", "Finalizados"].map(option => (
          <TouchableOpacity key={option} onPress={() => setFilter(option)} style={{
            paddingVertical: 9, paddingHorizontal: 12, marginRight: 8,
            backgroundColor: filter === option ? "#492027" : C.panel,
            borderColor: filter === option ? C.red : C.border, borderWidth: 1, borderRadius: 4,
          }}>
            <Text style={{ color: "white", fontSize: 11 }}>{option}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {loading ? <ActivityIndicator color={C.red} /> : (
        <FlatList
          data={filtered}
          keyExtractor={(item, index) => String(item.loanId || item.id || item._id || index)}
          ListEmptyComponent={<Text style={{ color: C.muted }}>No loans to display.</Text>}
          renderItem={({ item }) => {
            const equipment = typeof item.item === "string"
  ? item.item
  : item.item?.nombre || item.item?.name || item.nombre || item.equipo || "Sports equipment";
            const status = item.estado || item.estatus || item.status || "Sin estado";
            const time = item.horaSalida || item.fechaPrestamo || item.createdAt || "No date";
            const place = item.canchaOActividad || item.cancha || item.actividad || "Not specified";
            return (
              <Panel>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={{ color: "white", fontSize: 14, fontWeight: "700", flex: 1 }}>{equipment}</Text>
                  <Text style={{ color: String(status).toUpperCase() === "ACTIVO" ? C.green : "#D7B45C", fontSize: 11 }}>{status}</Text>
                </View>
                <Text style={{ color: C.muted, fontSize: 11, marginTop: 8 }}>Quantity: {item.cantidad ?? 1}</Text>
                <Text style={{ color: C.muted, fontSize: 11, marginTop: 5 }}>Court / Activity: {place}</Text>
                <Text style={{ color: C.muted, fontSize: 11, marginTop: 5 }}>Date: {String(time).slice(0, 10)}</Text>
              </Panel>
            );
          }}
        />
      )}
    </Page>
  );
}

