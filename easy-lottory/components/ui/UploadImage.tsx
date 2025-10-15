import React, { useState } from 'react';
import { View, Pressable, Text, StyleSheet } from 'react-native';
import { mockPost } from '../../src/mocks/api';

export default function UploadImage({ onUploaded }: { onUploaded: (image_id: number) => void }) {
  const [loading, setLoading] = useState(false);
  return (
    <View>
      <Pressable style={styles.btn} onPress={async () => { setLoading(true); await new Promise(r=>setTimeout(r,500)); setLoading(false); onUploaded(Math.floor(Math.random()*1000)+1); }}>
        <Text>{loading ? 'Uploading...' : 'แนบรูป'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({ btn: { padding: 10, backgroundColor: '#eee', borderRadius: 6 } });
