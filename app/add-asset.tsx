import { router } from 'expo-router';
import { useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { addAsset } from '@/lib/db/queries';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function AddAssetScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const [name, setName] = useState('');
  const [balance, setBalance] = useState('');
  const [type, setType] = useState('bank');

  const handleSubmit = () => {
    const parsed = parseFloat(balance);
    if (!name.trim() || isNaN(parsed)) return;
    addAsset({
      name: name.trim(),
      balance: parsed,
      type,
      currency: 'USD',
    });
    router.back();
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ThemedView style={styles.form}>
        <ThemedText type="subtitle" style={[styles.label, { color: colors.text }]}>
          Name
        </ThemedText>
        <TextInput
          style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
          placeholder="e.g. Checking, 401k"
          placeholderTextColor={colors.icon}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />
        <ThemedText type="subtitle" style={[styles.label, { color: colors.text }]}>
          Balance
        </ThemedText>
        <TextInput
          style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
          placeholder="0.00"
          placeholderTextColor={colors.icon}
          value={balance}
          onChangeText={setBalance}
          keyboardType="decimal-pad"
        />
        <ThemedText type="subtitle" style={[styles.label, { color: colors.text }]}>
          Type
        </ThemedText>
        <TextInput
          style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
          placeholder="bank, investment, cash, other"
          placeholderTextColor={colors.icon}
          value={type}
          onChangeText={setType}
        />
        <Pressable
          style={[styles.button, { backgroundColor: colors.primary }]}
          onPress={handleSubmit}>
          <ThemedText type="defaultSemiBold" style={styles.buttonText}>
            Add Asset
          </ThemedText>
        </Pressable>
      </ThemedView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  form: {
    flex: 1,
    padding: 28,
    gap: 16,
  },
  label: {
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
  },
  button: {
    marginTop: 24,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
  },
});
