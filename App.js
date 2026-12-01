
import React from "react";
import { NavigationContainer, DarkTheme } from "@react-navigation/native";

import AppNavigator from "./src/navigation/AppNavigator";
import { C } from "./src/components/UI";

const theme = {
  ...DarkTheme,

  colors: {
    ...DarkTheme.colors,
    primary: C.red,
    background: C.bg,
    card: C.panel,
    text: C.white,
    border: C.border,
    notification: C.red,
  },
};

export default function App() {
  return (
    <NavigationContainer theme={theme}>
      <AppNavigator />
    </NavigationContainer>
  );
}
