
import React, { useEffect, useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  Alert, ActivityIndicator, StyleSheet
} from "react-native";
import { apiFetch, getArray } from "../services/api";
import { C, Page, Heading, Panel } from "../components/UI";

export default function AdminScreen() {
  const [section, setSection] = useState("materials");
  const [loading, setLoading] = useState(false);
  const [materials, setMaterials] = useState([]);
  const [loans, setLoans] = useState([]);
  const [users, setUsers] = useState([]);

  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [deporte, setDeporte] = useState("");
  const [estadoFisico, setEstadoFisico] = useState("BUENO");
  const [cantidadTotal, setCantidadTotal] = useState("1");
  const [editingMaterialId, setEditingMaterialId] = useState(null);
  const [editCantidad, setEditCantidad] = useState("");

  const [notas, setNotas] = useState("");

  async function loadData() {
    try {
      setLoading(true);
      const [m, l, u] = await Promise.all([
        apiFetch("/api/sports/items"),
        apiFetch("/api/sports/loans"),
        apiFetch("/api/users")
      ]);
      setMaterials(getArray(m));
      setLoans(getArray(l));
      setUsers(getArray(u));
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function createMaterial() {
    if (!codigo.trim() || !nombre.trim() || !deporte.trim() ||
        !cantidadTotal.trim()) {
      Alert.alert("Datos incompletos", "Completa todos los campos.");
      return;
    }

    try {
      await apiFetch("/api/sports/items", {
        method: "POST",
        body: JSON.stringify({
          codigo: codigo.trim(),
          nombre: nombre.trim(),
          deporte: deporte.trim(),
          estadoFisico,
          cantidadTotal: Number(cantidadTotal)
        })
      });
      setCodigo("");
      setNombre("");
      setDeporte("");
      setCantidadTotal("1");
      Alert.alert("Correcto", "Material registrado.");
      loadData();
    } catch (error) {
      Alert.alert("No se pudo registrar", error.message);
    }
  }

  function startEditMaterial(item) {
    setEditingMaterialId(String(item.id));
    setEditCantidad(String(item.cantidadTotal || 0));
  }

  async function updateMaterial(item) {
    const cantidad = Number(editCantidad);

    if (!Number.isInteger(cantidad) || cantidad < 0) {
      Alert.alert("Invalid quantity", "Enter a valid quantity.");
      return;
    }

    try {
      await apiFetch(`/api/sports/items/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          estadoFisico: item.estadoFisico || "BUENO",
          cantidadTotal: cantidad
        })
      });

      setEditingMaterialId(null);
      setEditCantidad("");
      Alert.alert("Success", "Quantity updated.");
      loadData();
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  }
  async function returnLoan(loan, condition) {
    try {
      await apiFetch(`/api/sports/loans/${loan.loanId}/return`, {
        method: "PATCH",
        body: JSON.stringify({
          estadoDevolucion: condition,
          notas: notas.trim()
        })
      });
      setNotas("");
      Alert.alert("Correcto", "Devolución registrada.");
      loadData();
    } catch (error) {
      Alert.alert("Error al devolver", error.message);
    }
  }

  async function changeRole(user, role) {
    Alert.alert(
      "Cambiar rol",
      `¿Asignar el rol ${role} a ${user.nombre || user.email}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Confirmar",
          onPress: async () => {
            try {
              await apiFetch(`/api/users/${user.id}/role`, {
                method: "PATCH",
                body: JSON.stringify({ rol: role })
              });
              loadData();
            } catch (error) {
              Alert.alert("Error", error.message);
            }
          }
        }
      ]
    );
  }

  function TabButton({ value, label }) {
    return (
      <TouchableOpacity
        onPress={() => setSection(value)}
        style={[styles.tab, section === value && styles.activeTab]}
      >
        <Text style={styles.tabText}>{label}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <Page>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Heading
          subtitle="ADMINISTRATION / UTR SPORTS"
        >
          Admin Panel
        </Heading>

        <View style={styles.tabs}>
          <TabButton value="materials" label="Materials" />
          <TabButton value="returns" label="Returns" />
          <TabButton value="users" label="Users" />
        </View>

        {loading && <ActivityIndicator color={C.red} />}

        {section === "materials" && (
          <>
            <Panel>
              <Text style={styles.title}>Register material</Text>
              <Input label="Code" value={codigo} change={setCodigo} />
              <Input label="Name" value={nombre} change={setNombre} />
              <Input label="Sport" value={deporte} change={setDeporte} />
              <Input label="Total quantity" value={cantidadTotal}
                change={setCantidadTotal} keyboard="numeric" />
              <Text style={styles.label}>Physical condition</Text>
              <View style={styles.inline}>
                <Choice label="Good" active={estadoFisico === "BUENO"}
                  press={() => setEstadoFisico("BUENO")} />
                <Choice label="Damaged" active={estadoFisico === "DANADO"}
                  press={() => setEstadoFisico("DANADO")} />
              </View>
              <Action label="Register material" press={createMaterial} />
            </Panel>

            <Text style={styles.title}>Inventory</Text>
            {materials.map((item, index) => (
              <Panel key={String(item.id || item._id || index)}>
                <Text style={styles.itemTitle}>{item.nombre}</Text>
                <Text style={styles.detail}>
                  {item.codigo} · {item.deporte}
                </Text>
                <Text style={styles.detail}>
                  Quantity: {item.cantidadTotal} · {item.estadoFisico}
                </Text>
                {editingMaterialId === String(item.id) ? (
                  <View style={{ marginTop: 12 }}>
                    <Input label="New total quantity"
                      value={editCantidad}
                      change={setEditCantidad}
                      keyboard="numeric" />
                    <Action label="Save quantity"
                      press={() => updateMaterial(item)} />
                    <Action label="Cancel" secondary
                      press={() => {
                        setEditingMaterialId(null);
                        setEditCantidad("");
                      }} />
                  </View>
                ) : (
                  <Action label="Update quantity" secondary
                    press={() => startEditMaterial(item)} />
                )}
              </Panel>
            ))}
          </>
        )}

        {section === "returns" && (
          <>
            <Text style={styles.title}>Active loans</Text>
            <Input label="Return notes (optional)" value={notas}
              change={setNotas} />
            {loans.filter(x => x.estatus === "ACTIVO").map((loan, index) => (
              <Panel key={String(loan.loanId || index)}>
                <Text style={styles.itemTitle}>{loan.item}</Text>
                <Text style={styles.detail}>
                  User: {loan.usuario} · Quantity: {loan.cantidad}
                </Text>
                <Text style={styles.detail}>
                  Activity: {loan.canchaOActividad || "—"}
                </Text>
                <Action label="Return in good condition"
                  press={() => returnLoan(loan, "BUENO")} />
                <Action label="Return damaged" secondary
                  press={() => returnLoan(loan, "DANADO")} />
              </Panel>
            ))}
          </>
        )}

        {section === "users" && (
          <>
            <Text style={styles.title}>User management</Text>
            {users.map((user, index) => (
              <Panel key={String(user.id || index)}>
                <Text style={styles.itemTitle}>
                  {user.nombre || "User"}
                </Text>
                <Text style={styles.detail}>{user.email}</Text>
                <Text style={styles.detail}>Current role: {user.rol}</Text>
                {user.rol !== "ADMIN" ? (
                  <Action label="Promote to ADMIN"
                    secondary press={() => changeRole(user, "ADMIN")} />
                ) : (
                  <Action label="Change to USER"
                    secondary press={() => changeRole(user, "USER")} />
                )}
              </Panel>
            ))}
          </>
        )}

        <TouchableOpacity onPress={loadData} style={styles.refresh}>
          <Text style={styles.tabText}>Refresh data</Text>
        </TouchableOpacity>
      </ScrollView>
    </Page>
  );
}

function Input({ label, value, change, keyboard }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={change}
        keyboardType={keyboard || "default"}
        placeholder={label}
        placeholderTextColor="#777"
        style={styles.input}
      />
    </View>
  );
}

function Choice({ label, active, press }) {
  return (
    <TouchableOpacity onPress={press}
      style={[styles.choice, active && styles.activeTab]}>
      <Text style={styles.tabText}>{label}</Text>
    </TouchableOpacity>
  );
}

function Action({ label, press, secondary }) {
  return (
    <TouchableOpacity onPress={press}
      style={[styles.action, secondary && styles.secondary]}>
      <Text style={styles.actionText}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: "row", marginBottom: 18, gap: 6 },
  tab: { flex: 1, padding: 10, backgroundColor: C.panel,
    borderRadius: 4, alignItems: "center" },
  activeTab: { backgroundColor: C.red },
  tabText: { color: "white", fontSize: 11, fontWeight: "700" },
  title: { color: C.white, fontSize: 16, fontWeight: "700",
    marginBottom: 12 },
  label: { color: C.muted, fontSize: 11, marginBottom: 6 },
  input: { backgroundColor: C.field, borderColor: C.border,
    borderWidth: 1, borderRadius: 4, padding: 11,
    color: C.white, fontSize: 13 },
  inline: { flexDirection: "row", gap: 8, marginBottom: 12 },
  choice: { padding: 10, backgroundColor: C.field, borderRadius: 4 },
  itemTitle: { color: C.white, fontWeight: "700", fontSize: 14 },
  detail: { color: C.muted, fontSize: 11, marginTop: 5 },
  action: { backgroundColor: C.red, padding: 12,
    alignItems: "center", borderRadius: 4, marginTop: 10 },
  secondary: { backgroundColor: "transparent",
    borderWidth: 1, borderColor: C.border },
  actionText: { color: "white", fontWeight: "700", fontSize: 11 },
  refresh: { padding: 16, alignItems: "center", marginBottom: 20 }
});
