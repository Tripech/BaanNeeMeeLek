import React from 'react';
import { View, Text, Pressable, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';

export default function BillDetail() {
  const { id } = useLocalSearchParams();
  return (
    <View style={{ padding: 16 }}>
      <Text>Bill {id}</Text>
      <Pressable onPress={() => { navigator.clipboard?.writeText(`https://app.example.com/bills/${id}`); Alert.alert('copied'); }}>
        <Text>Copy link</Text>
      </Pressable>
      <Pressable onPress={() => Alert.alert('export') }><Text>Export รูป</Text></Pressable>
    </View>
  );
}
