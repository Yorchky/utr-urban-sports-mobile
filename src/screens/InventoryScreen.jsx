import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList, ActivityIndicator, Alert } from "react-native";
import { apiFetch, getArray } from "../services/api";
import { Page, Brand, Heading, Panel, C } from "../components/UI";

export default function InventoryScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [sport, setSport] = useState("Todos");
  const [loading, setLoading] = useState(true);

  const loadItems = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiFetch("/api/sports/items");
      setItems(getArray(data));
    } catch (error) {
      Alert.alert("Inventario", error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadItems(); }, [loadItems]);

  const sports = ["Todos", ...new Set(items.map(x => x.deporte || x.sport).filter(Boolean))];

  const filtered = items.filter(item => {
    const name = item.nombre || item.name || "";
    const code = item.codigo || item.code || "";
    const category = item.deporte || item.sport || "";
    const matchesSearch = `${name} ${code} ${category}`.toLowerCase().includes(search.toLowerCase());
    const matchesSport = sport === "Todos" || category === sport;
    return matchesSearch && matchesSport;
  });

  function available(item) {
    return item.disponibles ?? item.cantidadDisponible ?? item.stockDisponible ?? item.cantidad ?? 0;
  }

  return (
    <Page>
      <Brand />
      <Heading subtitle="Find and request sports equipment">Sports Inventory</Heading>

      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Search equipment..."
        placeholderTextColor="#777"
        style={{ backgroundColor: C.field, borderColor: C.border, borderWidth: 1, color: "white", padding: 12, borderRadius: 4, marginBottom: 12 }}
      />

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={sports}
        keyExtractor={(x, i) => `${x}-${i}`}
        style={{ maxHeight: 42, marginBottom: 14 }}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => setSport(item)} style={{
            borderWidth: 1, borderColor: sport === item ? C.red : C.border,
            backgroundColor: sport === item ? "#492027" : C.panel,
            borderRadius: 4, paddingHorizontal: 12, paddingVertical: 8, marginRight: 8,
          }}>
            <Text style={{ color: "white", fontSize: 11 }}>{item}</Text>
          </TouchableOpacity>
        )}
      />

      {loading ? <ActivityIndicator color={C.red} /> : (
        <FlatList
          data={filtered}
          keyExtractor={(item, index) => String(item.id || item._id || index)}
          ListEmptyComponent={<Text style={{ color: C.muted }}>No equipment found.</Text>}
          renderItem={({ item }) => {
            const quantity = available(item);
            const name = item.nombre || item.name || "Equipment";
            const code = item.codigo || item.code || item.id || "";
            const condition = item.estadoFisico || item.condicion || item.estado || "No condition data";
            return (
              <Panel>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={{ color: "white", fontWeight: "700", fontSize: 14 }}>{name}</Text>
                    <Text style={{ color: C.muted, fontSize: 10, marginTop: 5 }}>{code} · {item.deporte || item.sport || "Sports"}</Text>
                    <Text style={{ color: C.muted, fontSize: 10, marginTop: 5 }}>Condition: {condition}</Text>
                    <Text style={{ color: C.muted, fontSize: 10, marginTop: 4 }}>{quantity} available</Text>
                  </View>
                  <TouchableOpacity
                    disabled={Number(quantity) <= 0}
                    onPress={() => navigation.navigate("RequestLoan", { item })}
                    style={{ backgroundColor: C.red, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 4, opacity: Number(quantity) <= 0 ? 0.4 : 1 }}
                  >
                    <Text style={{ color: "white", fontSize: 11, fontWeight: "700" }}>Select</Text>
                  </TouchableOpacity>
                </View>
              </Panel>
            );
          }}
        />
      )}
    </Page>
  );
}
