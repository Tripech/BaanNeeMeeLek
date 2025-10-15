import React, { useMemo, useState } from 'react';
import { View, TextInput, Pressable, Text, StyleSheet, Alert, ScrollView, Modal } from 'react-native';
import BetTypeSelector, { TYPES as BET_TYPES } from '@/components/ui/BetTypeSelector';
import QuickAmountButtons from '@/components/ui/QuickAmountButtons';
import BillItemsTable from '@/components/ui/BillItemsTable';
import MiniCharts from '@/components/ui/MiniCharts';
import { useStore, BillItem } from '@/src/store/useStore';
import { mockPost } from '@/src/mocks/api';

function permutations(s: string) {
  if (s.length <= 1) return [s];
  const res: string[] = [];
  for (let i = 0; i < s.length; i++) {
    const rest = s.slice(0, i) + s.slice(i + 1);
    for (const p of permutations(rest)) res.push(s[i] + p);
  }
  return Array.from(new Set(res));
}

const TYPE_LABELS: Record<string,string> = {
  TWO_TOP: '2 บน',
  TWO_BOTTOM: '2 ล่าง',
  THREE_STRAIGHT: '3 เต็ง',
  THREE_TODD: '3 โต๊ด',
};

export default function NewBill() {
  const [billName, setBillName] = useState('');
  // types are multi-select now
  const [selectedTypes, setSelectedTypes] = useState<Record<string, boolean>>({
    TWO_TOP: true,
    TWO_BOTTOM: false,
    THREE_STRAIGHT: false,
    THREE_TODD: false,
  });
  const [number, setNumber] = useState('');
  const [amount, setAmount] = useState<number | string>('');
  const [reverseOn, setReverseOn] = useState(false);
  const [topBottomOn, setTopBottomOn] = useState(false);
  const [tengAllOn, setTengAllOn] = useState(false);
  const [tengTordOn, setTengTordOn] = useState(false);

  const addItem = useStore((s: any) => s.addItem);
  const removeItem = useStore((s: any) => s.removeItem);
  const updateItem = useStore((s: any) => s.updateItem);
  const resetBill = useStore((s: any) => s.resetBill);
  const items: BillItem[] = useStore((s: any) => s.currentBill.items || []);

  // simulation rows editable before adding
  const [simRows, setSimRows] = useState<Array<{ id: string; bettype: string; number_text: string; amount: number }>>([]);
  const [banModalVisible, setBanModalVisible] = useState(false);
  const [banItems, setBanItems] = useState<Array<{bettype:string;number_text:string}>>([]);
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [toast, setToast] = useState<{msg:string;type:'success'|'error'|'warning'}|null>(null);

  const showToast = (msg: string, type: 'success'|'error'|'warning'='success') => {
    setToast({ msg, type });
    setTimeout(()=> setToast(null), 2600);
  };

  const digitPress = (d: string) => {
    setNumber((v) => (typeof v === 'string' ? v + d : String(d)));
  };

  const backspace = () => setNumber((s) => (s ? s.slice(0, -1) : ''));

  const onQuickAmountPick = (a: number) => setAmount(a);

  const helperReverse = () => setReverseOn((v) => !v);

  const helperTopBottom = () => setTopBottomOn((v) => !v);

  const handleAddSingle = async (bt: string, numText: string, amt: number) => {
    // validate amount
    if (!amt || Number(amt) <= 0) {
      return { ok: false, reason: 'AMOUNT_ZERO' };
    }
    const v: any = await mockPost('/api/blocks/validate', { round_id: 'r1', bettype: bt, number_text: numText });
    if (v?.rule === 'BAN') return { ok: false, reason: 'BAN', payload: v };
    // allow REDUCE but inform via toast
    if (v?.rule === 'REDUCE') showToast(`หมายเหตุ: ${numText} ลดราคา payout ${v.payout_rate}`, 'warning');
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    addItem({ id, bettype: bt, number_text: numText, amount: amt });
    return { ok: true };
  };

  // build simulation rows from current state
  const buildSimulation = () => {
    const rows: Array<{ id: string; bettype: string; number_text: string; amount: number }> = [];
    const num = number;
    if (!num) return rows;
    const amt = Number(amount) || 0;

    const wantsTwo = selectedTypes.TWO_TOP || selectedTypes.TWO_BOTTOM || topBottomOn;
    const wantsThree = selectedTypes.THREE_STRAIGHT || selectedTypes.THREE_TODD || tengAllOn || tengTordOn;

    // Two-digit handlers
    if (num.length === 2 && wantsTwo) {
      const base = [num];
      if (reverseOn) {
        const rev = num.split('').reverse().join('');
        if (!base.includes(rev)) base.push(rev);
      }
      const includeTop = selectedTypes.TWO_TOP || topBottomOn;
      const includeBottom = selectedTypes.TWO_BOTTOM || topBottomOn;
      base.forEach((n) => {
        if (includeTop) rows.push({ id: `sim-${n}-TOP`, bettype: 'TWO_TOP', number_text: n, amount: amt });
        if (includeBottom) rows.push({ id: `sim-${n}-BOTTOM`, bettype: 'TWO_BOTTOM', number_text: n, amount: amt });
      });
    }

    // Three-digit handlers
    if (num.length === 3 && wantsThree) {
      if (tengAllOn) {
        const perms = permutations(num);
        perms.forEach((p) => rows.push({ id: `sim-${p}-3`, bettype: 'THREE_STRAIGHT', number_text: p, amount: amt }));
      } else if (tengTordOn) {
        rows.push({ id: `sim-${num}-3s`, bettype: 'THREE_STRAIGHT', number_text: num, amount: amt });
        rows.push({ id: `sim-${num}-3t`, bettype: 'THREE_TODD', number_text: num, amount: amt });
      } else {
        if (selectedTypes.THREE_STRAIGHT) rows.push({ id: `sim-${num}-3s`, bettype: 'THREE_STRAIGHT', number_text: num, amount: amt });
        if (selectedTypes.THREE_TODD) rows.push({ id: `sim-${num}-3t`, bettype: 'THREE_TODD', number_text: num, amount: amt });
      }
    }

    return rows;
  };

  // update simRows whenever relevant inputs change
  React.useEffect(() => {
    setSimRows(buildSimulation());
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [number, amount, selectedTypes, reverseOn, topBottomOn, tengAllOn, tengTordOn]);

  const onTengAll = () => {
    if (tengTordOn) setTengTordOn(false);
    setTengAllOn((v) => !v);
  };

  const onTengTord = () => {
    if (tengAllOn) setTengAllOn(false);
    setTengTordOn((v) => !v);
  };

  const onConfirmBill = async () => {
    if (!items.length) return Alert.alert('ไม่มีรายการในบิล');
    const bill: any = await mockPost('/api/bills', { round_id: 'r1', name: billName || 'Manual', source: 'MANUAL' });
    await mockPost(`/api/bills/${bill.id}/items`, items.map((it: BillItem)=>({bettype:it.bettype, number_text:it.number_text, amount:it.amount})));
    await mockPost(`/api/bills/${bill.id}/submit`, {});
    Alert.alert('บิลยืนยันแล้ว');
    resetBill();
  };

  const onAdd = async () => {
    if (simRows.length === 0) return showToast('ไม่มีรายการที่จะเพิ่ม','error');
    const banned: Array<{bettype:string;number_text:string}> = [];
    for (const r of simRows) {
      const v: any = await mockPost('/api/blocks/validate', { round_id: 'r1', bettype: r.bettype, number_text: r.number_text });
      if (v?.rule === 'BAN') banned.push({bettype: r.bettype, number_text: r.number_text});
    }
    if (banned.length>0) {
      setBanItems(banned);
      setBanModalVisible(true);
      return;
    }
    for (const r of simRows) {
      const res = await handleAddSingle(r.bettype, r.number_text, r.amount);
      if (!res.ok) {
        if (res.reason === 'AMOUNT_ZERO') {
          showToast(`ราคาต้องมากกว่า 0 สำหรับ ${r.number_text}`,'error');
          return;
        }
      }
    }
    setSimRows([]);
    showToast('เพิ่มรายการสำเร็จ','success');
  };

  const digits = useMemo(() => ['1','2','3','4','5','6','7','8','9','0'], []);

  // determine max length for number field
  const maxLen = (() => {
    if (tengAllOn || tengTordOn || selectedTypes.THREE_STRAIGHT || selectedTypes.THREE_TODD) return 3;
    if (selectedTypes.TWO_TOP || selectedTypes.TWO_BOTTOM || reverseOn || topBottomOn) return 2;
    return 3;
  })();

  return (
    <ScrollView style={styles.page} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text style={styles.title}>Lottery Input</Text>

      <Text style={styles.label}>ชื่อบิล</Text>
      <TextInput placeholder="Enter bill name" value={billName} onChangeText={setBillName} style={styles.input} />

      <Text style={styles.label}>ประเภทการแทง</Text>
      <View style={styles.row}>{BET_TYPES.map((t:any)=>(
        <Pressable key={t.key} style={[styles.typeBtn, selectedTypes[t.key] && styles.typeBtnActive]} onPress={()=> setSelectedTypes((s)=> ({...s, [t.key]: !s[t.key]}))}>
          <Text style={[styles.typeText, selectedTypes[t.key] && { color: '#fff' }]}>{t.label}</Text>
        </Pressable>
      ))}</View>

      <Text style={styles.label}>เลขที่แทง</Text>
      <TextInput placeholder="Enter bet amount" value={String(number)} onChangeText={(t)=>{
        const digitsOnly = t.replace(/\D/g,'').slice(0, maxLen);
        setNumber(digitsOnly);
      }} keyboardType="numeric" style={styles.input} onSubmitEditing={onAdd} />

      <View style={styles.digitsRow}>
        {digits.map((d)=> (
          <Pressable key={d} style={styles.digit} onPress={()=> digitPress(d)}><Text style={styles.digitText}>{d}</Text></Pressable>
        ))}
        <Pressable style={[styles.digit, styles.redDigit]} onPress={backspace}><Text style={[styles.digitText,{color:'#fff'}]}>ลบ</Text></Pressable>
      </View>

      <Text style={styles.label}>ราคาแทง</Text>
      <TextInput placeholder="Enter bet amount" value={String(amount)} onChangeText={(t)=>{
        const digitsOnly = t.replace(/\D/g,'');
        const val = digitsOnly === '' ? '' : Number(digitsOnly);
        setAmount(val);
      }} keyboardType="numeric" style={styles.input} onSubmitEditing={onAdd} />
      <QuickAmountButtons onPick={onQuickAmountPick} />

      <Text style={styles.label}>ตัวช่วยการแทง</Text>
      <View style={styles.row}>
  <Pressable style={[styles.helperBtn, reverseOn && styles.helperBtnActive]} onPress={()=>{ if (number.length===2) setReverseOn((v)=>!v); else showToast('รองรับเฉพาะเลข 2 หลัก','error');}}><Text style={[styles.helperText, reverseOn && {color:'#fff'}]}>กลับ</Text></Pressable>
  <Pressable style={[styles.helperBtn, topBottomOn && styles.helperBtnActive]} onPress={()=>{ if (number.length===2) setTopBottomOn((v)=>!v); else showToast('รองรับเฉพาะเลข 2 หลัก','error');}}><Text style={[styles.helperText, topBottomOn && {color:'#fff'}]}>บน/ล่าง</Text></Pressable>
        <Pressable style={[styles.helperBtn, tengAllOn && styles.helperBtnActive]} onPress={onTengAll}><Text style={[styles.helperText, tengAllOn && {color:'#fff'}]}>เต็งทุกประตู</Text></Pressable>
      </View>
      <View style={styles.row}>
        <Pressable style={[styles.helperBtn, tengTordOn && styles.helperBtnActive]} onPress={onTengTord}><Text style={[styles.helperText, tengTordOn && {color:'#fff'}]}>เต็ง/โต๊ด</Text></Pressable>
      </View>

  

      <Text style={[styles.sectionTitle]}>Simulation</Text>
      {simRows.length===0 ? <Text style={{color:'#666'}}>ยังไม่มีเลขที่เลือก</Text> : (
        <>
          <View style={styles.tableHeader}>
            <Text style={styles.th}>ประเภท</Text>
            <Text style={styles.th}>เลข</Text>
            <Text style={styles.th}>ราคา</Text>
            <Text style={styles.th}>การกระทำ</Text>
          </View>
          {simRows.map((r)=> (
            <View key={r.id} style={styles.simRow}>
              <Text style={{flex:1}}>{TYPE_LABELS[r.bettype] || r.bettype} • </Text>
              <TextInput value={r.number_text} onChangeText={(t)=> setSimRows((s)=> s.map(x=> x.id===r.id?{...x, number_text: t}: x))} style={styles.simInput} keyboardType="numeric" />
              <TextInput value={String(r.amount)} onChangeText={(t)=> setSimRows((s)=> s.map(x=> x.id===r.id?{...x, amount: Number(t||0)}: x))} style={styles.simInput} keyboardType="numeric" onSubmitEditing={onAdd} />
              <View style={{flexDirection:'row', gap:8}}>
                <Pressable style={styles.smallBtn} onPress={async ()=>{ const res = await handleAddSingle(r.bettype, r.number_text, r.amount); if (!res.ok) Alert.alert('ไม่สามารถเพิ่ม'); else setSimRows((s)=> s.filter(x=> x.id!==r.id)); }}><Text style={{color:'#fff'}}>Add</Text></Pressable>
                <Pressable style={styles.smallDelete} onPress={()=> setSimRows((s)=> s.filter(x=> x.id!==r.id))}><Text style={{color:'#fff'}}>Del</Text></Pressable>
              </View>
            </View>
          ))}
        </>
      )}
  {simRows.length>0 && <Pressable style={[styles.confirmBtn,{marginTop:8}]} onPress={async ()=>{ for(const r of simRows){ await handleAddSingle(r.bettype, r.number_text, r.amount); } setSimRows([]); showToast('เพิ่มเรียบร้อย','success'); }}><Text style={{color:'#fff'}}>เพิ่มทั้งหมดลงบิล</Text></Pressable>}

  <Text style={[styles.sectionTitle]}>ตารางยอดแทงของรวมบิล</Text>
      {/* grouped by type */}
      {['TWO_TOP','TWO_BOTTOM','THREE_STRAIGHT','THREE_TODD'].map((t)=>(
        <View key={t} style={{marginTop:8}}>
          <Text style={{fontWeight:'700'}}>{TYPE_LABELS[t] || t}</Text>
          <View style={styles.tableHeader}>
            <Text style={styles.th}>เลข</Text>
            <Text style={styles.th}>ราคา</Text>
            <Text style={styles.th}>การกระทำ</Text>
          </View>
          {(items.filter(it=> it.bettype===t)).length===0 ? <Text style={{color:'#666'}}>ไม่มีรายการ</Text> : (
            items.filter(it=> it.bettype===t).map((it)=> (
              <View key={it.id} style={styles.itemRow}>
                <Text style={{flex:1}}>{it.number_text}</Text>
                <TextInput value={String(it.amount)} onChangeText={(v)=> updateItem(it.id, { amount: Number(v||0) })} style={styles.simInput} keyboardType="numeric" />
                <Pressable style={styles.smallDelete} onPress={()=> removeItem(it.id)}><Text style={{color:'#fff'}}>Del</Text></Pressable>
              </View>
            ))
          )}
        </View>
      ))}

      <View style={{flexDirection:'row', gap:12}}>
        <Pressable style={styles.blackBtn} onPress={onConfirmBill}><Text style={{color:'#fff'}}>ยืนยันบิล</Text></Pressable>
        <Pressable style={styles.cancelBtn} onPress={resetBill}><Text style={{color:'#fff'}}>ยกเลิก</Text></Pressable>
      </View>

      <Text style={styles.sectionTitle}>Dashboard ยอดรวมของการแทง</Text>
      <MiniCharts summary={{}} />

      {/* BAN Modal */}
      <Modal visible={banModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={{fontWeight:'700', marginBottom:8}}>รายการที่ถูก BAN</Text>
            {banItems.map((b,i)=> (<Text key={i}>{TYPE_LABELS[b.bettype] || b.bettype} - {b.number_text}</Text>))}
            <View style={{flexDirection:'row', gap:8, marginTop:12}}>
              <Pressable style={styles.blackBtn} onPress={()=>{ setBanModalVisible(false); }}>{/* close */}<Text style={{color:'#fff'}}>ปิด</Text></Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Confirm Modal */}
      <Modal visible={confirmModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={{fontWeight:'700', marginBottom:8}}>ยืนยันการส่งบิล</Text>
            <Text>คุณต้องการยืนยันบิลและส่งข้อมูลไปยังระบบหรือไม่?</Text>
            <View style={{flexDirection:'row', gap:8, marginTop:12}}>
              <Pressable style={styles.blackBtn} onPress={async ()=>{ const bill: any = await mockPost('/api/bills', { round_id: 'r1', name: billName || 'Manual', source: 'MANUAL' }); await mockPost(`/api/bills/${bill.id}/items`, items.map((it: BillItem)=>({bettype:it.bettype, number_text:it.number_text, amount:it.amount}))); await mockPost(`/api/bills/${bill.id}/submit`, {}); showToast('ยืนยันบิลสำเร็จ','success'); setConfirmModalVisible(false); resetBill(); }}><Text style={{color:'#fff'}}>ยืนยัน</Text></Pressable>
              <Pressable style={styles.cancelBtn} onPress={()=> setConfirmModalVisible(false)}><Text style={{color:'#fff'}}>ยกเลิก</Text></Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Toast */}
      {toast && (
        <View style={[styles.toast, toast.type==='error'?{backgroundColor:'#ef4444'}: toast.type==='warning'?{backgroundColor:'#f59e0b'}:{backgroundColor:'#16a34a'}]}>
          <Text style={{color:'#fff'}}>{toast.msg}</Text>
        </View>
      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: '#f8fafc' },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 8 },
  label: { fontWeight: '600', marginTop: 8 },
  input: { padding: 10, backgroundColor: '#fff', borderRadius: 8, marginTop: 6 },
  row: { flexDirection: 'row', gap: 8, marginTop: 8, flexWrap: 'wrap' },
  typeBtn: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 12, backgroundColor: '#eef2ff' },
  typeBtnActive: { backgroundColor: '#4f46e5' },
  helperBtnActive: { backgroundColor: '#3730a3' },
  typeText: { color: '#111' },
  digitsRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginTop: 8 },
  digit: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#4f46e5', alignItems: 'center', justifyContent: 'center' },
  digitText: { color: '#fff', fontWeight: '700' },
  redDigit: { backgroundColor: '#ef4444' },
  helperBtn: { padding: 10, borderRadius: 12, backgroundColor: '#4f46e5', marginTop: 6 },
  helperText: { color: '#fff' },
  confirmBtn: { marginTop: 12, padding: 12, backgroundColor: '#000', alignItems: 'center', borderRadius: 8 },
  sectionTitle: { marginTop: 12, fontWeight: '700' },
  blackBtn: { padding: 12, backgroundColor: '#000', borderRadius: 8, alignItems: 'center', flex: 1 },
  cancelBtn: { padding: 12, backgroundColor: '#ef4444', borderRadius: 8, alignItems: 'center', flex: 1 },
  simRow: { flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 8 },
  simInput: { width: 80, padding: 8, backgroundColor: '#fff', borderRadius: 6 },
  smallBtn: { padding: 8, backgroundColor: '#2563eb', borderRadius: 6 },
  tableHeader: { flexDirection: 'row', gap: 8, marginTop: 8, backgroundColor:'#eef2f8', padding: 8, borderRadius: 6 },
  th: { flex:1, fontWeight:'700' },
  itemRow: { flexDirection: 'row', gap: 8, alignItems: 'center', padding: 8, backgroundColor: '#fff', borderRadius: 6, marginTop: 6 },
  smallDelete: { padding: 8, backgroundColor: '#ef4444', borderRadius: 6 },
  modalOverlay: { flex:1, backgroundColor:'rgba(0,0,0,0.4)', alignItems:'center', justifyContent:'center' },
  modalCard: { width: '90%', backgroundColor:'#fff', padding: 12, borderRadius: 8 },
  toast: { position:'absolute', left: 16, right:16, bottom: 24, padding:12, borderRadius:8, alignItems:'center' },
});
