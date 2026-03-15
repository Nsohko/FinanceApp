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
import { addDebit } from '@/lib/db/queries';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function AddDebitScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('expense');

  const handleSubmit = () => {
    const parsed = parseFloat(amount);
    if (!name.trim() || isNaN(parsed)) return;
    addDebit({
      name: name.trim(),
      amount: parsed,
      category,
      isRecurring: false,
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
          placeholder="e.g. Rent, Electric"
          placeholderTextColor={colors.icon}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />
        <ThemedText type="subtitle" style={[styles.label, { color: colors.text }]}>
          Amount
        </ThemedText>
        <TextInput
          style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
          placeholder="0.00"
          placeholderTextColor={colors.icon}
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
        />
        <ThemedText type="subtitle" style={[styles.label, { color: colors.text }]}>
          Category
        </ThemedText>
        <TextInput
          style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
          placeholder="expense, bill, subscription, other"
          placeholderTextColor={colors.icon}
          value={category}
          onChangeText={setCategory}
        />
        <Pressable
          style={[styles.button, { backgroundColor: colors.primary }]}
          onPress={handleSubmit}>
          <ThemedText type="defaultSemiBold" style={styles.buttonText}>
            Add Debit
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
