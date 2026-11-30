import React, { useEffect, useState } from "react";
import { Text, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Page, Brand, Heading, Panel, ActionButton, C } from "../components/UI";

export default function AccountScreen({ navigation }) {
  const [user, setUser] = useState({});

  useEffect(() => {
    AsyncStorage.getItem("user").then(value => {
      if (value) setUser(JSON.parse(value));
    });
  }, []);

  async function logout() {
    await AsyncStorage.multiRemove(["token", "user"]);
    navigation.getParent()?.reset({ index: 0, routes: [{ name: "Login" }] });
  }

  return (
    <Page>
      <Brand />
      <Heading>Account</Heading>
      <Panel>
        <Text style={{ color: "white", fontSize: 17, fontWeight: "700" }}>{user.nombre || "UTR Sports User"}</Text>
        <Text style={{ color: C.muted, fontSize: 12, marginTop: 9 }}>{user.email || "No email available"}</Text>
        <Text style={{ color: C.muted, fontSize: 12, marginTop: 6 }}>Student ID: {user.matricula || "—"}</Text>
        <Text style={{ color: C.muted, fontSize: 12, marginTop: 6 }}>Role: {user.rol || "USER"}</Text>
      </Panel>
      <ActionButton title="Logout" onPress={logout} />
    </Page>
  );
}
