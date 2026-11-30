import React from "react";
import { NavigationContainer, DarkTheme } from "@react-navigation/native";
import AppNavigator from "./src/navigation/AppNavigator";

const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: "#101010",
    card: "#191919",
    text: "#FFFFFF",
    border: "#343434",
    primary: "#C32635",
  },
};

export default function App() {
  return (
    <NavigationContainer theme={theme}>
      <AppNavigator />
    </NavigationContainer>
  );
}
