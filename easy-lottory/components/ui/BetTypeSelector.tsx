import React from 'react';
import { View, Pressable, Text, StyleSheet } from 'react-native';

export const TYPES = [
  { key: 'TWO_TOP', label: '2 บน' },
  { key: 'TWO_BOTTOM', label: '2 ล่าง' },
  { key: 'THREE_STRAIGHT', label: '3 เต็ง' },
  { key: 'THREE_TODD', label: '3 โต๊ด' },
];

export default function BetTypeSelector({ value, onChange }: { value?: string; onChange: (v: string) => void }) {
  return (
    <View style={styles.row}>
      {TYPES.map((t) => (
        <Pressable
          key={t.key}
          style={[styles.btn, value === t.key && styles.active]}
          onPress={() => onChange(t.key)}>
          <Text style={styles.label}>{t.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  btn: { padding: 10, borderRadius: 6, backgroundColor: '#eee' },
  active: { backgroundColor: '#0ea5e9' },
  label: { fontSize: 14 },
});
