import React, { useState } from 'react';
import { View, Text, Pressable, Alert } from 'react-native';
import MiniCharts from '@/components/ui/MiniCharts';
import { mockPost } from '@/src/mocks/api';

export default function Summary() {
  const [plan, setPlan] = useState<any>(null);
  const runPlan = async () => {
    const p = await mockPost('/api/forwarding/suggest', { round_id: 'r1', bettype: 'TWO_TOP' });
    setPlan(p);
    Alert.alert('suggest ready');
  };

  return (
    <View style={{ padding: 16 }}>
      <MiniCharts summary={{}} />
      <Pressable onPress={runPlan}><Text>คำนวณตัดยอด</Text></Pressable>
      <View style={{ marginTop: 12 }}>
        {plan && plan.map((p: any, i: number) => (<Text key={i}>{p.number_text} over {p.over}</Text>))}
      </View>
    </View>
  );
}
