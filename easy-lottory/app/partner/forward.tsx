import React, { useState } from 'react';
import { View, Text, Pressable, Alert } from 'react-native';
import PartnerForwardTable from '@/components/ui/PartnerForwardTable';
import UploadImage from '@/components/ui/UploadImage';
import { mockPost } from '@/src/mocks/api';

export default function PartnerForward() {
  const [data, setData] = useState<any[]>([]);
  const loadSuggest = async () => {
    const p = await mockPost('/api/forwarding/suggest', { round_id: 'r1', bettype: 'TWO_TOP' });
    setData(p as any[]);
  };
  const onChange = (idx: number, val: number) => {
    setData((d) => d.map((r,i)=> i===idx?{...r, take: val}:r));
  };
  const onCommit = async () => {
    await mockPost('/api/forwarding/commit', { round_id: 'r1', operations: data.map(d=>({ partner_id: 1, bettype: 'TWO_TOP', number_text: d.number_text, amount: d.take || 0, source_items: [], image_id: null })) });
    Alert.alert('saved');
  };

  return (
    <View style={{ padding: 16 }}>
      <Pressable onPress={loadSuggest}><Text>Load suggest</Text></Pressable>
      <PartnerForwardTable data={data} onChange={onChange} />
      <UploadImage onUploaded={(id)=> Alert.alert('uploaded '+id)} />
      <Pressable onPress={onCommit}><Text>บันทึกการส่ง</Text></Pressable>
    </View>
  );
}
