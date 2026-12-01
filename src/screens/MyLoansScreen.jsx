
import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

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
      Alert.alert("Mis préstamos", error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLoans();
  }, [loadLoans]);

  const filtered = loans.filter(loan => {
    const status = String(
      loan.estado || loan.estatus || loan.status || ""
    ).toUpperCase();

    if (filter === "Activos") return status === "ACTIVO";
    if (filter === "Finalizados") return status === "FINALIZADO";
    return true;
  });

  function renderLoan({ item }) {
    const equipment =
      typeof item.item === "string"
        ? item.item
        : item.item?.nombre ||
          item.item?.name ||
          item.nombre ||
          item.equipo ||
          "Equipo deportivo";

    const status =
      item.estado || item.estatus || item.status || "Sin estado";

    const normalizedStatus = String(status).toUpperCase();
    const isActive = normalizedStatus === "ACTIVO";

    const time =
      item.horaSalida ||
      item.fechaPrestamo ||
      item.createdAt ||
      "Sin fecha";

    const place =
      item.canchaOActividad ||
      item.cancha ||
      item.actividad ||
      "No especificado";

    return (
      <Panel>
        <View style={styles.loanCard}>
          <View style={styles.loanHeader}>
            <View style={styles.equipmentContainer}>
              <Text style={styles.equipment}>{equipment}</Text>
              <Text style={styles.loanId}>
                PRÉSTAMO #{item.loanId || item.id || item._id || "—"}
              </Text>
            </View>

            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: isActive
                    ? "#173426"
                    : "#382F1D",
                },
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: isActive
                      ? C.green
                      : C.warning,
                  },
                ]}
              />
              <Text
                style={[
                  styles.statusText,
                  {
                    color: isActive ? C.green : C.warning,
                  },
                ]}
              >
                {status}
              </Text>
            </View>
          </View>

          <View style={styles.separator} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>CANTIDAD</Text>
            <Text style={styles.infoValue}>
              {item.cantidad ?? 1} unidad(es)
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>CANCHA / ACTIVIDAD</Text>
            <Text style={styles.infoValue}>{place}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>FECHA</Text>
            <Text style={styles.infoValue}>
              {String(time).slice(0, 10)}
            </Text>
          </View>
        </View>
      </Panel>
    );
  }

  return (
    <Page>
      <Brand />

      <Heading subtitle="Consulta el estado de tus solicitudes y revisa tu historial de equipo deportivo.">
        Mis préstamos
      </Heading>

      <View style={styles.summary}>
        <Text style={styles.summaryNumber}>{loans.length}</Text>
        <View>
          <Text style={styles.summaryTitle}>MIS SOLICITUDES</Text>
          <Text style={styles.summarySubtitle}>
            Préstamos registrados
          </Text>
        </View>
      </View>

      <Text style={styles.filterTitle}>FILTRAR SOLICITUDES</Text>

      <View style={styles.filters}>
        {["Todos", "Activos", "Finalizados"].map(option => (
          <TouchableOpacity
            key={option}
            onPress={() => setFilter(option)}
            activeOpacity={0.8}
            style={[
              styles.filterButton,
              filter === option && styles.activeFilter,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                filter === option && styles.activeFilterText,
              ]}
            >
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>HISTORIAL DE PRÉSTAMOS</Text>
        <Text style={styles.resultCount}>
          {filtered.length} registros
        </Text>
      </View>

      {loading ? (
        <ActivityIndicator
          color={C.red}
          size="large"
          style={styles.loader}
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item, index) =>
            String(item.loanId || item.id || item._id || index)
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>
                SIN PRÉSTAMOS
              </Text>
              <Text style={styles.emptyText}>
                No hay solicitudes para mostrar en esta sección.
              </Text>
            </View>
          }
          renderItem={renderLoan}
        />
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  summary: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.redSoft,
    borderWidth: 1,
    borderColor: "#54252D",
    borderRadius: 12,
    padding: 17,
    marginBottom: 23,
  },

  summaryNumber: {
    color: C.white,
    fontSize: 32,
    fontWeight: "900",
    marginRight: 16,
  },

  summaryTitle: {
    color: C.white,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1,
  },

  summarySubtitle: {
    color: C.secondary,
    fontSize: 11,
    marginTop: 4,
  },

  filterTitle: {
    color: C.secondary,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.8,
    marginBottom: 10,
  },

  filters: {
    flexDirection: "row",
    marginBottom: 22,
  },

  filterButton: {
    paddingVertical: 10,
    paddingHorizontal: 13,
    marginRight: 8,
    backgroundColor: C.panel,
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 20,
  },

  activeFilter: {
    backgroundColor: C.redSoft,
    borderColor: C.red,
  },

  filterText: {
    color: C.secondary,
    fontSize: 11,
    fontWeight: "700",
  },

  activeFilterText: {
    color: C.white,
  },

  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  listTitle: {
    color: C.white,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.7,
  },

  resultCount: {
    color: C.muted,
    fontSize: 11,
  },

  listContent: {
    paddingBottom: 25,
  },

  loanCard: {
    gap: 13,
  },

  loanHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
  },

  equipmentContainer: {
    flex: 1,
  },

  equipment: {
    color: C.white,
    fontSize: 16,
    fontWeight: "900",
  },

  loanId: {
    color: C.muted,
    fontSize: 10,
    fontWeight: "700",
    marginTop: 6,
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 20,
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },

  statusText: {
    fontSize: 10,
    fontWeight: "900",
  },

  separator: {
    height: 1,
    backgroundColor: C.border,
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },

  infoLabel: {
    color: C.muted,
    fontSize: 10,
    fontWeight: "800",
    flex: 1,
  },

  infoValue: {
    color: C.secondary,
    fontSize: 12,
    fontWeight: "600",
    flex: 1,
    textAlign: "right",
  },

  loader: {
    marginTop: 30,
  },

  empty: {
    backgroundColor: C.panel,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    padding: 22,
    alignItems: "center",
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
    lineHeight: 18,
  },
});
