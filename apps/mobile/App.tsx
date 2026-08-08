import { useEffect } from "react";
import { NavigationContainer, DarkTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { PaperProvider, MD3DarkTheme } from "react-native-paper";
import WizardScreen from "./src/screens/WizardScreen";
import ClassScreen from "./src/screens/ClassScreen";
import { initDb } from "./src/services/localDb";

const Stack = createNativeStackNavigator();

const temaDojo = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: "#dc2626",
    background: "#0f0f10",
    surface: "#18181b",
  },
};

export default function App() {
  useEffect(() => {
    initDb().catch(console.error);
  }, []);

  return (
    <PaperProvider theme={temaDojo}>
      <NavigationContainer theme={{ ...DarkTheme, colors: { ...DarkTheme.colors, background: "#0f0f10" } }}>
        <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: "#18181b" }, headerTintColor: "#fff" }}>
          <Stack.Screen name="Wizard" component={WizardScreen} options={{ title: "Dojo AI" }} />
          <Stack.Screen name="Clase" component={ClassScreen} options={{ title: "Clase generada" }} />
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}
