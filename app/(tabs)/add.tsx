import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  KeyboardAvoidingView,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { addAsset, addDebit } from '@/lib/db/queries';
import { useColorScheme } from '@/hooks/use-color-scheme';

type AddMode = 'asset' | 'debit';

export default function AddScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { width } = useWindowDimensions();
  const isNarrow = width < 400;
  const padding = isNarrow ? 16 : 24;

  const [mode, setMode] = useState<AddMode>('asset');

  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('bank');
  const [category, setCategory] = useState('expense');

  useFocusEffect(
    useCallback(() => {
      setName('');
      setAmount('');
      setType('bank');
      setCategory('expense');
    }, []),
  );

  const handleSubmit = () => {
    const parsed = parseFloat(amount);
    if (!name.trim() || isNaN(parsed)) return;

    if (mode === 'asset') {
      addAsset({
        name: name.trim(),
        balance: parsed,
        type,
        currency: 'USD',
      });
    } else {
      addDebit({
        name: name.trim(),
        amount: parsed,
        category,
        isRecurring: false,
      });
    }
    setName('');
    setAmount('');
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.form, { paddingHorizontal: padding }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <ThemedText type="title" style={[styles.title, { color: colors.text }]}>
            Add Entry
          </ThemedText>

          <View style={[styles.modeToggle, { backgroundColor: colors.card }]}>
            <Pressable
              onPress={() => setMode('asset')}
              style={[
                styles.modeButton,
                mode === 'asset' && { backgroundColor: colors.primary },
              ]}>
              <IconSymbol
                name="creditcard.fill"
                size={22}
                color={mode === 'asset' ? '#fff' : colors.text}
              />
              <ThemedText
                type="defaultSemiBold"
                style={{
                  color: mode === 'asset' ? '#fff' : colors.text,
                  fontSize: 15,
                }}>
                Asset
              </ThemedText>
            </Pressable>
            <Pressable
              onPress={() => setMode('debit')}
              style={[
                styles.modeButton,
                mode === 'debit' && { backgroundColor: colors.primary },
              ]}>
              <IconSymbol
                name="doc.text.fill"
                size={22}
                color={mode === 'debit' ? '#fff' : colors.text}
              />
              <ThemedText
                type="defaultSemiBold"
                style={{
                  color: mode === 'debit' ? '#fff' : colors.text,
                  fontSize: 15,
                }}>
                Debit
              </ThemedText>
            </Pressable>
          </View>

          <ThemedText type="subtitle" style={[styles.label, { color: colors.text }]}>
            Name
          </ThemedText>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
            placeholder={mode === 'asset' ? 'e.g. Checking, 401k' : 'e.g. Rent, Electric'}
            placeholderTextColor={colors.icon}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />

          <ThemedText type="subtitle" style={[styles.label, { color: colors.text }]}>
            {mode === 'asset' ? 'Balance' : 'Amount'}
          </ThemedText>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
            placeholder="0.00"
            placeholderTextColor={colors.icon}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
          />

          {mode === 'asset' ? (
            <>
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
            </>
          ) : (
            <>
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
            </>
          )}

          <Pressable
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={handleSubmit}>
            <ThemedText type="defaultSemiBold" style={styles.buttonText}>
              {mode === 'asset' ? 'Add Asset' : 'Add Debit'}
            </ThemedText>
          </Pressable>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  form: {
    paddingTop: 20,
    paddingBottom: 24,
    gap: 14,
  },
  title: {
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  modeToggle: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
    overflow: 'hidden',
  },
  modeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 10,
  },
  label: {
    marginTop: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 48,
  },
  button: {
    marginTop: 20,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    minHeight: 52,
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
  },
});
