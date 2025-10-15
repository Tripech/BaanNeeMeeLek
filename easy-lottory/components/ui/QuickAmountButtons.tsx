import React from 'react';
import { View, Pressable, Text, StyleSheet } from 'react-native';

const AMTS = [10, 20, 50, 100, 500];

export default function QuickAmountButtons({ onPick }: { onPick: (amt: number) => void }) {
  return (
    <View style={styles.row}>
      {AMTS.map((a) => (
        <Pressable key={a} onPress={() => onPick(a)} style={styles.btn}>
          <Text>{a}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: 8 }, btn: { padding: 10, backgroundColor: '#eee', borderRadius: 6 } });
