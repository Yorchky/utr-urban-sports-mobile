
import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

export const C = {
  bg: "#111214",
  panel: "#1D2024",
  field: "#141619",
  border: "#30343A",
  borderLight: "#41464E",
  red: "#C62836",
  redHover: "#E03544",
  redSoft: "#351C21",
  white: "#F5F5F6",
  muted: "#777D85",
  secondary: "#B0B3B8",
  green: "#63CF91",
  warning: "#EDC15E",
  danger: "#ED727A",
};

export function Page({ children }) {
  return <View style={styles.page}>{children}</View>;
}

export function Brand() {
  return (
    <Text style={styles.brand}>
      UTR SPORTS <Text style={styles.brandAccent}>//</Text>
    </Text>
  );
}

export function Heading({ children, subtitle }) {
  return (
    <View style={styles.headingContainer}>
      <Text style={styles.heading}>{children}</Text>
      {subtitle ? (
        <Text style={styles.subtitle}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType,
}) {
  return (
    <View style={styles.fieldContainer}>
      <Text style={styles.label}>{label}</Text>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={C.muted}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType || "default"}
        autoCapitalize="none"
        selectionColor={C.red}
        style={styles.input}
      />
    </View>
  );
}

export function ActionButton({
  title,
  onPress,
  secondary,
  disabled,
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
      style={[
        styles.button,
        secondary && styles.secondary,
        disabled && styles.disabled,
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          secondary && styles.secondaryText,
        ]}
      >
        {title}
      </Text>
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
  page: {
    flex: 1,
    backgroundColor: C.bg,
    padding: 22,
  },

  brand: {
    color: C.white,
    fontSize: 15,
    fontWeight: "900",
    marginBottom: 30,
    letterSpacing: 1.5,
  },

  brandAccent: {
    color: C.red,
  },

  headingContainer: {
    marginBottom: 24,
  },

  heading: {
    color: C.white,
    fontSize: 27,
    fontWeight: "900",
    marginBottom: 7,
    letterSpacing: 0.3,
  },

  subtitle: {
    color: C.secondary,
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
  },

  fieldContainer: {
    marginBottom: 17,
  },

  label: {
    color: C.secondary,
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 8,
    letterSpacing: 0.4,
  },

  input: {
    backgroundColor: C.field,
    borderColor: C.border,
    borderWidth: 1,
    color: C.white,
    borderRadius: 9,
    paddingHorizontal: 14,
    height: 49,
    fontSize: 15,
    fontWeight: "500",
  },

  button: {
    backgroundColor: C.red,
    minHeight: 49,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 5,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },

  secondary: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: C.borderLight,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 1,
    textTransform: "uppercase",
  },

  secondaryText: {
    color: C.white,
  },

  disabled: {
    opacity: 0.45,
  },

  panel: {
    backgroundColor: C.panel,
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 14,
  },

  small: {
    color: C.muted,
    fontSize: 12,
    fontWeight: "500",
    marginTop: 6,
  },
});
