import React from 'react';
import { View, Pressable, Text, StyleSheet } from 'react-native';

export default function NumberPad({ onPress }: { onPress: (s: string) => void }) {
  const keys = ['1','2','3','4','5','6','7','8','9','0','<-'];
  return (
    <View style={styles.grid}>
      {keys.map((k) => (
        <Pressable key={k} style={styles.key} onPress={() => onPress(k)}>
          <Text>{k}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, key: { width: 60, height: 40, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f3f4f6', borderRadius: 6 } });
