
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from "react-native";

import { apiFetch, getArray } from "../services/api";
import { C, Page, Brand, Heading, Panel } from "../components/UI";

const SPORTS = ["Futbol", "Basquetbol", "Voleibol", "Tenis", "Atletismo", "Otro"];
const CONDITIONS = ["NUEVO", "BUENO", "DESGASTADO"];

function getNextCode(materials) {
  const numbers = materials.map(item => {
    const match = String(item.codigo || "").match(/^DEP-(\d+)$/i);
    return match ? Number(match[1]) : 0;
  });

  const next = Math.max(0, ...numbers) + 1;
  return `DEP-${String(next).padStart(3, "0")}`;
}

function getUserId(user) {
  return user.id ?? user._id;
}

function getLoanItemName(loan) {
  if (typeof loan.item === "string") return loan.item;
  return loan.item?.nombre || loan.item?.name || "Material deportivo";
}

export default function AdminScreen() {
  const [section, setSection] = useState("materials");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [materials, setMaterials] = useState([]);
  const [loans, setLoans] = useState([]);
  const [users, setUsers] = useState([]);

  const [nombre, setNombre] = useState("");
  const [deporte, setDeporte] = useState("");
  const [showSports, setShowSports] = useState(false);
  const [estadoFisico, setEstadoFisico] = useState("BUENO");
  const [cantidadTotal, setCantidadTotal] = useState("1");

  const [editingMaterialId, setEditingMaterialId] = useState(null);
  const [editCantidad, setEditCantidad] = useState("");
  const [editEstado, setEditEstado] = useState("BUENO");

  const [notas, setNotas] = useState("");

  const nextCode = getNextCode(materials);
  const activeLoans = loans.filter(loan => loan.estatus === "ACTIVO");

  async function loadData() {
    try {
      setLoading(true);

      const results = await Promise.allSettled([
        apiFetch("/api/sports/items"),
        apiFetch("/api/sports/loans"),
        apiFetch("/api/users"),
      ]);

      if (results[0].status === "fulfilled") {
        setMaterials(getArray(results[0].value));
      } else {
        throw results[0].reason;
      }

      if (results[1].status === "fulfilled") {
        setLoans(getArray(results[1].value));
      }

      if (results[2].status === "fulfilled") {
        setUsers(getArray(results[2].value));
      }
    } catch (error) {
      Alert.alert("Error al cargar", error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function createMaterial() {
    const quantity = Number(cantidadTotal);

    if (!nombre.trim() || !deporte.trim()) {
      Alert.alert(
        "Datos incompletos",
        "Escribe el nombre y selecciona un deporte."
      );
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      Alert.alert(
        "Cantidad incorrecta",
        "La cantidad debe ser un numero entero mayor a cero."
      );
      return;
    }

    try {
      setSaving(true);

      await apiFetch("/api/sports/items", {
        method: "POST",
        body: JSON.stringify({
          codigo: nextCode,
          nombre: nombre.trim(),
          deporte: deporte.trim(),
          estadoFisico,
          cantidadTotal: quantity,
        }),
      });

      setNombre("");
      setDeporte("");
      setEstadoFisico("BUENO");
      setCantidadTotal("1");
      setShowSports(false);

      Alert.alert("Material registrado", `Se asigno el codigo ${nextCode}.`);
      await loadData();
    } catch (error) {
      Alert.alert("No se pudo registrar", error.message);
    } finally {
      setSaving(false);
    }
  }

  function startEditMaterial(item) {
    setEditingMaterialId(String(item.id ?? item._id));
    setEditCantidad(String(item.cantidadTotal ?? 0));
    setEditEstado(item.estadoFisico || "BUENO");
  }

  async function updateMaterial(item) {
    const quantity = Number(editCantidad);
    const id = item.id ?? item._id;

    if (!Number.isInteger(quantity) || quantity < 0) {
      Alert.alert(
        "Cantidad incorrecta",
        "Escribe un numero entero igual o mayor a cero."
      );
      return;
    }

    try {
      setSaving(true);

      await apiFetch(`/api/sports/items/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          estadoFisico: editEstado,
          cantidadTotal: quantity,
        }),
      });

      setEditingMaterialId(null);
      setEditCantidad("");

      Alert.alert("Actualizado", "El material se actualizo correctamente.");
      await loadData();
    } catch (error) {
      Alert.alert("Error al actualizar", error.message);
    } finally {
      setSaving(false);
    }
  }

  async function returnLoan(loan, condition) {
    Alert.alert(
      "Confirmar devolucion",
      condition === "BUENO"
        ? "Registrar la devolucion en buen estado?"
        : "Registrar la devolucion como danada?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Confirmar",
          onPress: async () => {
            try {
              setSaving(true);

              await apiFetch(`/api/sports/loans/${loan.loanId}/return`, {
                method: "PATCH",
                body: JSON.stringify({
                  estadoDevolucion: condition,
                  notas: notas.trim(),
                }),
              });

              setNotas("");
              Alert.alert("Correcto", "La devolucion fue registrada.");
              await loadData();
            } catch (error) {
              Alert.alert("Error al devolver", error.message);
            } finally {
              setSaving(false);
            }
          },
        },
      ]
    );
  }

  function changeRole(user, role) {
    const id = getUserId(user);

    if (!id) {
      Alert.alert("Error", "No se encontro el identificador del usuario.");
      return;
    }

    Alert.alert(
      "Cambiar rol",
      `Asignar el rol ${role} a ${user.nombre || user.email}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Confirmar",
          onPress: async () => {
            try {
              setSaving(true);

              await apiFetch(`/api/users/${id}/role`, {
                method: "PATCH",
                body: JSON.stringify({ rol: role }),
              });

              Alert.alert("Correcto", "El rol fue actualizado.");
              await loadData();
            } catch (error) {
              Alert.alert("Error", error.message);
            } finally {
              setSaving(false);
            }
          },
        },
      ]
    );
  }

  function toggleUserStatus(user) {
    const id = getUserId(user);
    const isActive = user.activo !== false;
    const nextStatus = !isActive;

    if (!id) {
      Alert.alert("Error", "No se encontro el identificador del usuario.");
      return;
    }

    Alert.alert(
      nextStatus ? "Activar usuario" : "Desactivar usuario",
      `Deseas ${nextStatus ? "activar" : "desactivar"} a ${user.nombre || user.email}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Confirmar",
          onPress: async () => {
            try {
              setSaving(true);

              await apiFetch(`/api/users/${id}/status`, {
                method: "PATCH",
                body: JSON.stringify({ activo: nextStatus }),
              });

              Alert.alert(
                "Correcto",
                `Usuario ${nextStatus ? "activado" : "desactivado"}.`
              );

              await loadData();
            } catch (error) {
              Alert.alert("Error", error.message);
            } finally {
              setSaving(false);
            }
          },
        },
      ]
    );
  }

  function TabButton({ value, label }) {
    const active = section === value;

    return (
      <TouchableOpacity
        onPress={() => setSection(value)}
        style={[styles.tab, active && styles.activeTab]}
      >
        <Text style={[styles.tabText, active && styles.activeTabText]}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  }

  function ConditionChoices({ value, onChange }) {
    return (
      <View style={styles.choiceRow}>
        {CONDITIONS.map(condition => (
          <TouchableOpacity
            key={condition}
            onPress={() => onChange(condition)}
            style={[
              styles.choice,
              value === condition && styles.activeChoice,
            ]}
          >
            <Text
              style={[
                styles.choiceText,
                value === condition && styles.activeChoiceText,
              ]}
            >
              {condition}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  }

  return (
    <Page>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Brand />

        <View style={styles.header}>
          <View style={styles.adminTag}>
            <View style={styles.adminDot} />
            <Text style={styles.adminTagText}>CONTROL ADMINISTRATIVO</Text>
          </View>

          <Heading subtitle="GESTIÓN DEPORTIVA / ADMINISTRACIÓN">
            Panel de administrador
          </Heading>
        </View>

        <View style={styles.summaryRow}>
          <SummaryCard label="MATERIALES" value={materials.length} />
          <SummaryCard label="PRÉSTAMOS ACTIVOS" value={activeLoans.length} />
          <SummaryCard label="USUARIOS" value={users.length} />
        </View>

        <View style={styles.tabs}>
          <TabButton value="materials" label="Materiales" />
          <TabButton value="returns" label="Devoluciones" />
          <TabButton value="users" label="Usuarios" />
        </View>

        {(loading || saving) && (
          <View style={styles.loading}>
            <ActivityIndicator color={C.red} size="large" />
            <Text style={styles.loadingText}>
              {saving ? "Procesando operación..." : "Cargando información..."}
            </Text>
          </View>
        )}

        {section === "materials" && (
          <>
            <Panel>
              <SectionHeading
                number="01"
                title="Registrar material"
                subtitle="Agrega nuevo equipo al inventario deportivo."
              />

              <Text style={styles.label}>CÓDIGO AUTOMÁTICO</Text>

              <View style={styles.codeBox}>
                <Text style={styles.codeText}>{nextCode}</Text>
                <Text style={styles.autoTag}>AUTO</Text>
              </View>

              <Input
                label="NOMBRE DEL MATERIAL"
                value={nombre}
                change={setNombre}
                placeholder="Ej. Balón de fútbol"
              />

              <Text style={styles.label}>DEPORTE</Text>

              <TouchableOpacity
                style={styles.dropdown}
                onPress={() => setShowSports(!showSports)}
              >
                <Text style={deporte ? styles.inputText : styles.placeholder}>
                  {deporte || "Seleccionar deporte"}
                </Text>
                <Text style={styles.dropdownArrow}>
                  {showSports ? "▲" : "▼"}
                </Text>
              </TouchableOpacity>

              {showSports && (
                <View style={styles.dropdownList}>
                  {SPORTS.map(sport => (
                    <TouchableOpacity
                      key={sport}
                      style={styles.dropdownOption}
                      onPress={() => {
                        setDeporte(sport);
                        setShowSports(false);
                      }}
                    >
                      <Text style={styles.optionText}>{sport}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <Input
                label="CANTIDAD TOTAL"
                value={cantidadTotal}
                change={setCantidadTotal}
                keyboard="numeric"
                placeholder="Ej. 10"
              />

              <Text style={styles.label}>ESTADO FÍSICO</Text>
              <ConditionChoices
                value={estadoFisico}
                onChange={setEstadoFisico}
              />

              <Action
                label={saving ? "Guardando..." : "REGISTRAR MATERIAL"}
                press={createMaterial}
                disabled={saving}
              />
            </Panel>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Inventario registrado</Text>
              <Text style={styles.sectionCount}>{materials.length} ITEMS</Text>
            </View>

            {materials.length === 0 && !loading && (
              <Panel>
                <EmptyState text="Todavía no hay materiales registrados." />
              </Panel>
            )}

            {materials.map((item, index) => {
              const id = String(item.id ?? item._id ?? index);
              const editing = editingMaterialId === id;

              return (
                <Panel key={id}>
                  <View style={styles.itemHeader}>
                    <View style={styles.itemIcon}>
                      <Text style={styles.itemIconText}>UTR</Text>
                    </View>
                    <View style={styles.itemHeading}>
                      <Text style={styles.itemTitle}>
                        {item.nombre || "Material deportivo"}
                      </Text>
                      <Text style={styles.itemCode}>
                        {item.codigo || "SIN CÓDIGO"} · {item.deporte || "SIN DEPORTE"}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.dataRow}>
                    <DataPill
                      label="CANTIDAD"
                      value={item.cantidadTotal ?? 0}
                    />
                    <DataPill
                      label="ESTADO"
                      value={item.estadoFisico || "SIN ESPECIFICAR"}
                    />
                  </View>

                  {editing ? (
                    <View style={styles.editBox}>
                      <Text style={styles.editTitle}>EDITAR MATERIAL</Text>

                      <Input
                        label="NUEVA CANTIDAD TOTAL"
                        value={editCantidad}
                        change={setEditCantidad}
                        keyboard="numeric"
                      />

                      <Text style={styles.label}>ESTADO FÍSICO</Text>
                      <ConditionChoices
                        value={editEstado}
                        onChange={setEditEstado}
                      />

                      <Action
                        label="GUARDAR CAMBIOS"
                        press={() => updateMaterial(item)}
                        disabled={saving}
                      />

                      <Action
                        label="CANCELAR"
                        secondary
                        press={() => setEditingMaterialId(null)}
                      />
                    </View>
                  ) : (
                    <Action
                      label="EDITAR MATERIAL"
                      secondary
                      press={() => startEditMaterial(item)}
                    />
                  )}
                </Panel>
              );
            })}
          </>
        )}

        {section === "returns" && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Devoluciones pendientes</Text>
              <Text style={styles.sectionCount}>{activeLoans.length} ACTIVOS</Text>
            </View>

            <Panel>
              <SectionHeading
                number="02"
                title="Registrar devolución"
                subtitle="Las notas se aplicarán a la devolución que registres."
              />

              <Input
                label="NOTAS DE DEVOLUCIÓN (OPCIONAL)"
                value={notas}
                change={setNotas}
                placeholder="Escribe alguna observación..."
              />
            </Panel>

            {activeLoans.length === 0 && (
              <Panel>
                <EmptyState text="No hay préstamos activos pendientes de devolución." />
              </Panel>
            )}

            {activeLoans.map((loan, index) => (
              <Panel key={String(loan.loanId || index)}>
                <View style={styles.loanStatus}>
                  <View style={styles.activeDot} />
                  <Text style={styles.loanStatusText}>PRÉSTAMO ACTIVO</Text>
                </View>

                <Text style={styles.itemTitle}>
                  {getLoanItemName(loan)}
                </Text>

                <View style={styles.loanDetails}>
                  <InfoLine label="USUARIO" value={loan.usuario || "No especificado"} />
                  <InfoLine label="CANTIDAD" value={loan.cantidad ?? 0} />
                  <InfoLine
                    label="ACTIVIDAD"
                    value={loan.canchaOActividad || "No especificada"}
                  />
                </View>

                <Text style={styles.label}>ESTADO DE DEVOLUCIÓN</Text>

                <Action
                  label="DEVOLVER EN BUEN ESTADO"
                  press={() => returnLoan(loan, "BUENO")}
                  disabled={saving}
                />

                <Action
                  label="DEVOLVER DAÑADO"
                  secondary
                  press={() => returnLoan(loan, "DANADO")}
                  disabled={saving}
                />
              </Panel>
            ))}
          </>
        )}

        {section === "users" && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Administración de usuarios</Text>
              <Text style={styles.sectionCount}>{users.length} CUENTAS</Text>
            </View>

            {users.length === 0 && !loading && (
              <Panel>
                <EmptyState text="No hay usuarios para mostrar." />
              </Panel>
            )}

            {users.map((user, index) => {
              const active = user.activo !== false;

              return (
                <Panel key={String(getUserId(user) || index)}>
                  <View style={styles.userHeader}>
                    <View style={styles.userAvatar}>
                      <Text style={styles.userAvatarText}>
                        {(user.nombre || "U").trim().charAt(0).toUpperCase()}
                      </Text>
                    </View>

                    <View style={styles.userHeading}>
                      <Text style={styles.itemTitle}>
                        {user.nombre || "Usuario"}
                      </Text>
                      <Text style={styles.detail}>
                        {user.email || "Sin correo"}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.userInfo}>
                    <InfoLine
                      label="MATRÍCULA"
                      value={user.matricula || "No disponible"}
                    />
                    <InfoLine
                      label="ROL ACTUAL"
                      value={user.rol || "USER"}
                    />
                  </View>

                  <View
                    style={[
                      styles.accountStatus,
                      active ? styles.accountActive : styles.accountInactive,
                    ]}
                  >
                    <View
                      style={[
                        styles.statusDot,
                        { backgroundColor: active ? C.green : C.danger },
                      ]}
                    />
                    <Text
                      style={[
                        styles.accountStatusText,
                        { color: active ? C.green : C.danger },
                      ]}
                    >
                      {active ? "CUENTA ACTIVA" : "CUENTA INACTIVA"}
                    </Text>
                  </View>

                  <Action
                    label={
                      user.rol === "ADMIN"
                        ? "CAMBIAR A USER"
                        : "PROMOVER A ADMIN"
                    }
                    secondary
                    press={() =>
                      changeRole(
                        user,
                        user.rol === "ADMIN" ? "USER" : "ADMIN"
                      )
                    }
                    disabled={saving}
                  />

                  <Action
                    label={active ? "DESACTIVAR USUARIO" : "ACTIVAR USUARIO"}
                    secondary={!active}
                    press={() => toggleUserStatus(user)}
                    disabled={saving}
                  />
                </Panel>
              );
            })}
          </>
        )}

        <TouchableOpacity onPress={loadData} style={styles.refresh}>
          <Text style={styles.refreshIcon}>↻</Text>
          <Text style={styles.refreshText}>ACTUALIZAR INFORMACIÓN</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          UTR SPORTS // ADMINISTRATION
        </Text>
      </ScrollView>
    </Page>
  );
}

function SummaryCard({ label, value }) {
  return (
    <View style={styles.summaryCard}>
      <Text style={styles.summaryValue}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

function SectionHeading({ number, title, subtitle }) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionNumber}>{number} //</Text>
      <Text style={styles.formTitle}>{title}</Text>
      <Text style={styles.formSubtitle}>{subtitle}</Text>
    </View>
  );
}

function Input({ label, value, change, keyboard, placeholder }) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={change}
        keyboardType={keyboard || "default"}
        placeholder={placeholder || label}
        placeholderTextColor={C.muted}
        style={styles.input}
      />
    </View>
  );
}

function Action({ label, press, secondary, disabled }) {
  return (
    <TouchableOpacity
      onPress={press}
      disabled={disabled}
      activeOpacity={0.8}
      style={[
        styles.action,
        secondary && styles.secondary,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.actionText, secondary && styles.secondaryText]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function DataPill({ label, value }) {
  return (
    <View style={styles.dataPill}>
      <Text style={styles.dataLabel}>{label}</Text>
      <Text style={styles.dataValue}>{String(value)}</Text>
    </View>
  );
}

function InfoLine({ label, value }) {
  return (
    <View style={styles.infoLine}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{String(value)}</Text>
    </View>
  );
}

function EmptyState({ text }) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyMark}>//</Text>
      <Text style={styles.emptyText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 20,
  },

  header: {
    marginTop: 8,
  },

  adminTag: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: C.redSoft,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    marginBottom: 14,
  },

  adminDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: C.red,
    marginRight: 7,
  },

  adminTagText: {
    color: C.redHover,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
  },

  summaryRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 18,
  },

  summaryCard: {
    flex: 1,
    minHeight: 82,
    backgroundColor: C.panel,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    paddingVertical: 13,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
  },

  summaryValue: {
    color: C.white,
    fontWeight: "900",
    fontSize: 23,
  },

  summaryLabel: {
    color: C.muted,
    fontSize: 8,
    fontWeight: "800",
    textAlign: "center",
    marginTop: 5,
    letterSpacing: 0.5,
  },

  tabs: {
    flexDirection: "row",
    gap: 7,
    marginBottom: 18,
  },

  tab: {
    flex: 1,
    paddingVertical: 13,
    paddingHorizontal: 3,
    backgroundColor: C.panel,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: C.border,
  },

  activeTab: {
    backgroundColor: C.red,
    borderColor: C.red,
  },

  tabText: {
    color: C.secondary,
    fontSize: 10,
    fontWeight: "800",
  },

  activeTabText: {
    color: C.white,
  },

  loading: {
    alignItems: "center",
    marginBottom: 16,
    gap: 7,
  },

  loadingText: {
    color: C.muted,
    fontSize: 11,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 9,
    marginBottom: 12,
  },

  sectionTitle: {
    color: C.white,
    fontSize: 16,
    fontWeight: "900",
    flex: 1,
  },

  sectionCount: {
    color: C.redHover,
    fontSize: 9,
    fontWeight: "900",
    marginLeft: 8,
  },

  sectionHeading: {
    marginBottom: 19,
  },

  sectionNumber: {
    color: C.redHover,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
    marginBottom: 7,
  },

  formTitle: {
    color: C.white,
    fontSize: 18,
    fontWeight: "900",
  },

  formSubtitle: {
    color: C.muted,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 6,
  },

  label: {
    color: C.muted,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.7,
    marginBottom: 8,
  },

  inputGroup: {
    marginBottom: 15,
  },

  input: {
    backgroundColor: C.field,
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 13,
    paddingVertical: 12,
    color: C.white,
    fontSize: 13,
  },

  inputText: {
    color: C.white,
    fontSize: 13,
    fontWeight: "600",
  },

  placeholder: {
    color: C.muted,
    fontSize: 13,
  },

  codeBox: {
    backgroundColor: C.redSoft,
    borderColor: C.red,
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
    marginBottom: 17,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  codeText: {
    color: C.white,
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 1.2,
  },

  autoTag: {
    color: C.redHover,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
  },

  dropdown: {
    backgroundColor: C.field,
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
    marginBottom: 15,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  dropdownArrow: {
    color: C.redHover,
    fontSize: 12,
  },

  dropdownList: {
    backgroundColor: C.panel,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 8,
    marginTop: -10,
    marginBottom: 15,
    overflow: "hidden",
  },

  dropdownOption: {
    padding: 13,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },

  optionText: {
    color: C.white,
    fontSize: 13,
    fontWeight: "600",
  },

  choiceRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    marginBottom: 13,
  },

  choice: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: C.field,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
  },

  activeChoice: {
    backgroundColor: C.redSoft,
    borderColor: C.red,
  },

  choiceText: {
    color: C.secondary,
    fontSize: 10,
    fontWeight: "800",
  },

  activeChoiceText: {
    color: C.white,
  },

  itemHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },

  itemIcon: {
    width: 43,
    height: 43,
    borderRadius: 10,
    backgroundColor: C.redSoft,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  itemIconText: {
    color: C.redHover,
    fontSize: 10,
    fontWeight: "900",
  },

  itemHeading: {
    flex: 1,
  },

  itemTitle: {
    color: C.white,
    fontWeight: "900",
    fontSize: 15,
  },

  itemCode: {
    color: C.muted,
    fontSize: 9,
    fontWeight: "800",
    marginTop: 5,
    letterSpacing: 0.5,
  },

  dataRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 8,
  },

  dataPill: {
    flex: 1,
    backgroundColor: C.field,
    borderRadius: 8,
    padding: 11,
    borderWidth: 1,
    borderColor: C.border,
  },

  dataLabel: {
    color: C.muted,
    fontSize: 8,
    fontWeight: "900",
    marginBottom: 5,
  },

  dataValue: {
    color: C.white,
    fontSize: 12,
    fontWeight: "800",
  },

  editBox: {
    borderTopWidth: 1,
    borderTopColor: C.border,
    marginTop: 14,
    paddingTop: 15,
  },

  editTitle: {
    color: C.redHover,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
    marginBottom: 14,
  },

  detail: {
    color: C.muted,
    fontSize: 11,
    marginTop: 6,
  },

  action: {
    backgroundColor: C.red,
    padding: 14,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    marginTop: 10,
  },

  secondary: {
    backgroundColor: C.field,
    borderWidth: 1,
    borderColor: C.border,
  },

  actionText: {
    color: C.white,
    fontWeight: "900",
    fontSize: 10,
    letterSpacing: 0.6,
  },

  secondaryText: {
    color: C.secondary,
  },

  disabled: {
    opacity: 0.5,
  },

  loanStatus: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: C.redSoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 13,
  },

  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.redHover,
    marginRight: 7,
  },

  loanStatusText: {
    color: C.redHover,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.6,
  },

  loanDetails: {
    backgroundColor: C.field,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 12,
    marginTop: 13,
    marginBottom: 16,
  },

  infoLine: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },

  infoLabel: {
    color: C.muted,
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 0.7,
    marginBottom: 5,
  },

  infoValue: {
    color: C.secondary,
    fontSize: 12,
    fontWeight: "700",
  },

  userHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },

  userAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: C.redSoft,
    borderWidth: 1,
    borderColor: C.red,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  userAvatarText: {
    color: C.white,
    fontSize: 18,
    fontWeight: "900",
  },

  userHeading: {
    flex: 1,
  },

  userInfo: {
    backgroundColor: C.field,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 12,
    marginBottom: 12,
  },

  accountStatus: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
  },

  accountActive: {
    backgroundColor: "#183126",
  },

  accountInactive: {
    backgroundColor: C.redSoft,
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 7,
  },

  accountStatusText: {
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.6,
  },

  emptyState: {
    alignItems: "center",
    paddingVertical: 17,
  },

  emptyMark: {
    color: C.red,
    fontSize: 25,
    fontWeight: "900",
    marginBottom: 8,
  },

  emptyText: {
    color: C.muted,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
  },

  refresh: {
    padding: 17,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    flexDirection: "row",
    gap: 8,
  },

  refreshIcon: {
    color: C.redHover,
    fontSize: 19,
    fontWeight: "900",
  },

  refreshText: {
    color: C.secondary,
    fontWeight: "900",
    fontSize: 10,
    letterSpacing: 0.7,
  },

  footer: {
    color: C.muted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 15,
  },
});
