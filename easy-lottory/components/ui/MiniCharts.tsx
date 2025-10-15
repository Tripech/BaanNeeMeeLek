import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function MiniCharts({ summary }: { summary?: any }) {
  // lightweight placeholder
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Dashboard ยอดรวม</Text>
      <View style={styles.charts}>
        <View style={styles.box}><Text>Bar</Text></View>
        <View style={styles.box}><Text>Pie</Text></View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ container: { gap: 8 }, title: { fontWeight: '700' }, charts: { flexDirection: 'row', gap: 8 }, box: { flex: 1, height: 80, backgroundColor: '#fff', borderRadius: 6, alignItems: 'center', justifyContent: 'center' } });
