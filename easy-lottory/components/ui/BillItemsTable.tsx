import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { BillItem } from '../../src/store/useStore';

export default function BillItemsTable({ items, onEdit, onDelete }: { items: BillItem[]; onEdit: (id: string) => void; onDelete: (id: string) => void }) {
  return (
    <View style={styles.container}>
      {items.map((it) => (
        <View key={it.id} style={styles.row}>
          <Text style={styles.left}>{it.number_text} ({it.bettype})</Text>
          <View style={styles.actions}>
            <Pressable onPress={() => onEdit(it.id)} style={styles.action}><Text>Edit</Text></Pressable>
            <Pressable onPress={() => onDelete(it.id)} style={styles.action}><Text>Del</Text></Pressable>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ container: { gap: 8 }, row: { flexDirection: 'row', justifyContent: 'space-between', padding: 8, backgroundColor: '#fff', borderRadius: 6 }, left: {}, actions: { flexDirection: 'row', gap: 8 }, action: { padding: 6 } });
