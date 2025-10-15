import React from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';

export default function PartnerForwardTable({ data, onChange }: { data: any[]; onChange: (idx: number, val: number) => void }) {
  return (
    <View style={styles.container}>
      {data.map((r, i) => (
        <View key={i} style={styles.row}>
          <Text style={styles.left}>{r.number_text} ({r.over})</Text>
          <TextInput keyboardType="numeric" value={String(r.take || '')} onChangeText={(v) => onChange(i, Number(v || 0))} style={styles.input} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ container: { gap: 8 }, row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 8, backgroundColor: '#fff', borderRadius: 6 }, left: {}, input: { width: 120, backgroundColor: '#f3f4f6', padding: 8, borderRadius: 6 } });
