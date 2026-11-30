import React from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";

export const C = {
  bg: "#101010",
  panel: "#191919",
  field: "#202020",
  border: "#343434",
  red: "#C32635",
  white: "#F5F5F5",
  muted: "#929292",
  green: "#66BD83",
};

export function Page({ children }) {
  return <View style={styles.page}>{children}</View>;
}

export function Brand() {
  return (
    <Text style={styles.brand}>
      UTR SPORTS <Text style={{ color: C.red }}>//</Text>
    </Text>
  );
}

export function Heading({ children, subtitle }) {
  return (
    <View style={{ marginBottom: 22 }}>
      <Text style={styles.heading}>{children}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function Field({ label, value, onChangeText, placeholder, secureTextEntry, keyboardType }) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#777"
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType || "default"}
        autoCapitalize="none"
        style={styles.input}
      />
    </View>
  );
}

export function ActionButton({ title, onPress, secondary, disabled }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[styles.button, secondary && styles.secondary, disabled && { opacity: 0.5 }]}
    >
      <Text style={styles.buttonText}>{title}</Text>
    </TouchableOpacity>
  );
}

export function Panel({ children }) {
  return <View style={styles.panel}>{children}</View>;
}

export function SmallText({ children }) {
  return <Text style={styles.small}>{children}</Text>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.bg, padding: 22 },
  brand: { color: C.white, fontSize: 11, fontWeight: "800", marginBottom: 28, letterSpacing: 0.5 },
  heading: { color: C.white, fontSize: 25, fontWeight: "700", marginBottom: 6 },
  subtitle: { color: C.muted, fontSize: 12 },
  label: { color: "#D6D6D6", fontSize: 11, marginBottom: 7 },
  input: {
    backgroundColor: C.field, borderColor: C.border, borderWidth: 1,
    color: C.white, borderRadius: 4, paddingHorizontal: 12, height: 45, fontSize: 13,
  },
  button: {
    backgroundColor: C.red, height: 45, borderRadius: 4,
    alignItems: "center", justifyContent: "center", marginTop: 4,
  },
  secondary: { backgroundColor: "transparent", borderWidth: 1, borderColor: C.border },
  buttonText: { color: "white", fontSize: 13, fontWeight: "700" },
  panel: {
    backgroundColor: C.panel, borderColor: C.border, borderWidth: 1,
    borderRadius: 5, padding: 14, marginBottom: 12,
  },
  small: { color: C.muted, fontSize: 11, marginTop: 5 },
});
