import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { LanguagePickerScreen } from '@/screens/LanguagePickerScreen';
import { HomeScreen } from '@/screens/HomeScreen';
import { NumbersScreen } from '@/screens/NumbersScreen';
import { StubModuleScreen } from '@/screens/StubModuleScreen';
import { palette } from '@/theme/tokens';

export type ModuleId = 'numbers' | 'colors' | 'animals' | 'directions' | 'flags';

export type RootStackParamList = {
  Language: undefined;
  Home: undefined;
  Numbers: undefined;
  Stub: { module: Exclude<ModuleId, 'numbers'> };
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const SEEN_LANG = 'mucitadasi.langPicked';

export function RootStack() {
  const [initial, setInitial] = useState<keyof RootStackParamList | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(SEEN_LANG).then((v) => {
      setInitial(v ? 'Home' : 'Language');
    });
  }, []);

  if (!initial) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={initial}
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.cream },
        }}
      >
        <Stack.Screen name="Language" component={LanguagePickerScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Numbers" component={NumbersScreen} />
        <Stack.Screen name="Stub" component={StubModuleScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export async function markLanguagePicked() {
  await AsyncStorage.setItem(SEEN_LANG, '1');
}
