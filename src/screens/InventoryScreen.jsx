
import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from "react-native";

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

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const sports = [
    "Todos",
    ...new Set(
      items.map(x => x.deporte || x.sport).filter(Boolean)
    ),
  ];

  const filtered = items.filter(item => {
    const name = item.nombre || item.name || "";
    const code = item.codigo || item.code || "";
    const category = item.deporte || item.sport || "";

    const matchesSearch =
      `${name} ${code} ${category}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesSport =
      sport === "Todos" || category === sport;

    return matchesSearch && matchesSport;
  });

  function available(item) {
    return (
      item.disponibles ??
      item.cantidadDisponible ??
      item.stockDisponible ??
      item.cantidad ??
      0
    );
  }

  function renderItem({ item }) {
    const quantity = available(item);
    const name = item.nombre || item.name || "Equipment";
    const code = item.codigo || item.code || item.id || "";
    const category = item.deporte || item.sport || "Deportes";
    const condition =
      item.estadoFisico ||
      item.condicion ||
      item.estado ||
      "Sin información";

    const hasStock = Number(quantity) > 0;

    return (
      <Panel>
        <View style={styles.itemCard}>
          <View style={styles.itemInfo}>
            <View style={styles.categoryTag}>
              <Text style={styles.categoryText}>
                {category.toUpperCase()}
              </Text>
            </View>

            <Text style={styles.itemName}>{name}</Text>

            <Text style={styles.itemCode}>
              {code}
            </Text>

            <View style={styles.details}>
              <Text style={styles.detailText}>
                Estado: {condition}
              </Text>

              <View style={styles.stockRow}>
                <View
                  style={[
                    styles.stockDot,
                    { backgroundColor: hasStock ? C.green : C.danger },
                  ]}
                />
                <Text
                  style={[
                    styles.stockText,
                    { color: hasStock ? C.green : C.danger },
                  ]}
                >
                  {quantity} disponibles
                </Text>
              </View>
            </View>
          </View>

          <TouchableOpacity
            disabled={!hasStock}
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate("RequestLoan", { item })
            }
            style={[
              styles.selectButton,
              !hasStock && styles.disabledButton,
            ]}
          >
            <Text style={styles.selectButtonText}>
              SOLICITAR
            </Text>
          </TouchableOpacity>
        </View>
      </Panel>
    );
  }

  return (
    <Page>
      <FlatList
        data={loading ? [] : filtered}
        keyExtractor={(item, index) =>
          String(item.id || item._id || index)
        }
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <Brand />

            <View style={styles.header}>
              <View style={styles.sectionTag}>
                <Text style={styles.sectionTagText}>
                  UTR SPORTS
                </Text>
              </View>

              <Heading subtitle="Consulta los materiales disponibles y solicita el equipo que necesitas.">
                Inventario
              </Heading>
            </View>

            <View style={styles.searchContainer}>
              <Text style={styles.searchIcon}>⌕</Text>
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Buscar equipo o deporte..."
                placeholderTextColor={C.muted}
                style={styles.searchInput}
              />
            </View>

            <View style={styles.filterHeader}>
              <Text style={styles.filterTitle}>
                FILTRAR POR DEPORTE
              </Text>
              <Text style={styles.resultCount}>
                {filtered.length} resultados
              </Text>
            </View>

            <FlatList
              horizontal
              nestedScrollEnabled
              showsHorizontalScrollIndicator={false}
              data={sports}
              keyExtractor={(item, index) => `${item}-${index}`}
              style={styles.filters}
              contentContainerStyle={styles.filterContent}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => setSport(item)}
                  activeOpacity={0.8}
                  style={[
                    styles.filterButton,
                    sport === item && styles.activeFilter,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      sport === item && styles.activeFilterText,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              )}
            />

            <View style={styles.listHeading}>
              <Text style={styles.listTitle}>
                EQUIPAMIENTO
              </Text>
              <View style={styles.titleLine} />
            </View>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator
              color={C.red}
              size="large"
              style={styles.loader}
            />
          ) : (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>
                SIN RESULTADOS
              </Text>
              <Text style={styles.emptyText}>
                No encontramos equipo con esos criterios.
              </Text>
            </View>
          )
        }
      />
    </Page>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: 30,
  },

  header: {
    marginTop: 8,
  },

  sectionTag: {
    alignSelf: "flex-start",
    backgroundColor: C.redSoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 15,
  },

  sectionTagText: {
    color: C.redHover,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.field,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    paddingHorizontal: 13,
    marginBottom: 22,
    height: 49,
  },

  searchIcon: {
    color: C.muted,
    fontSize: 25,
    marginRight: 9,
  },

  searchInput: {
    flex: 1,
    color: C.white,
    fontSize: 14,
    fontWeight: "500",
  },

  filterHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  filterTitle: {
    color: C.secondary,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.8,
  },

  resultCount: {
    color: C.muted,
    fontSize: 11,
  },

  filters: {
    flexGrow: 0,
    marginBottom: 21,
  },

  filterContent: {
    paddingVertical: 4,
    paddingRight: 8,
  },

  filterButton: {
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.panel,
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 9,
    marginRight: 8,
  },

  activeFilter: {
    backgroundColor: C.redSoft,
    borderColor: C.red,
  },

  filterText: {
    color: C.secondary,
    fontSize: 12,
    fontWeight: "700",
  },

  activeFilterText: {
    color: C.white,
  },

  listHeading: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 13,
  },

  listTitle: {
    color: C.white,
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 1,
  },

  titleLine: {
    flex: 1,
    height: 1,
    backgroundColor: C.border,
    marginLeft: 12,
  },

  itemCard: {
    gap: 14,
  },

  itemInfo: {
    flex: 1,
  },

  categoryTag: {
    alignSelf: "flex-start",
    backgroundColor: C.redSoft,
    borderRadius: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    marginBottom: 10,
  },

  categoryText: {
    color: C.redHover,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.8,
  },

  itemName: {
    color: C.white,
    fontSize: 17,
    fontWeight: "900",
    marginBottom: 5,
  },

  itemCode: {
    color: C.muted,
    fontSize: 11,
    fontWeight: "600",
  },

  details: {
    marginTop: 13,
    gap: 8,
  },

  detailText: {
    color: C.secondary,
    fontSize: 12,
  },

  stockRow: {
    flexDirection: "row",
    alignItems: "center",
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

  selectButton: {
    backgroundColor: C.red,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  selectButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1,
  },

  disabledButton: {
    opacity: 0.4,
  },

  loader: {
    marginTop: 35,
  },

  empty: {
    backgroundColor: C.panel,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    padding: 22,
    alignItems: "center",
    marginTop: 8,
  },

  emptyTitle: {
    color: C.white,
    fontSize: 14,
    fontWeight: "900",
  },

  emptyText: {
    color: C.muted,
    fontSize: 12,
    textAlign: "center",
    marginTop: 8,
  },
});
