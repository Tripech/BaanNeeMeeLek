// simple id generator to avoid extra deps
let _id = 1;
const uuid = () => `${Date.now().toString(36)}-${_id++}`;

type BillItem = { id: string; bettype: string; number_text: string; amount: number };
type Bill = { id: string; name?: string; round_id?: string; items: BillItem[]; status?: string };

const bills: Record<string, Bill> = {};

export async function mockPost(path: string, body: any) {
  if (path === '/api/bills') {
    const id = uuid();
    const bill: Bill = { id, name: body.name || 'Manual', round_id: body.round_id, items: [], status: 'draft' };
    bills[id] = bill;
    return bill;
  }

  if (path.match(/\/api\/bills\/.+\/items/)) {
    const id = path.split('/')[3];
    const items = body as Array<{ bettype: string; number_text: string; amount: number }>;
    const added = items.map((it) => ({ id: uuid(), ...it }));
    bills[id].items.push(...added);
    return added;
  }

  if (path.match(/\/api\/bills\/.+\/submit/)) {
    const id = path.split('/')[3];
    bills[id].status = 'submitted';
    return { ok: true };
  }

  if (path === '/api/blocks/validate') {
    // simple rule: numbers '000' or '111' are BAN, numbers starting with 9 are REDUCE
    const { number_text } = body;
    if (/^(000|111)$/.test(number_text)) return { rule: 'BAN' };
    if (/^9/.test(number_text)) return { rule: 'REDUCE', payout_rate: 60 };
    return { rule: 'OK' };
  }

  if (path === '/api/forwarding/suggest') {
    // return one suggestion per number
    return [
      { number_text: '22', over: 50, route: [{ partner_id: 1, take: 30 }, { partner_id: 2, take: 20 }] },
    ];
  }

  if (path === '/api/forwarding/commit') {
    return { ok: true };
  }

  return { error: 'not-mocked' };
}
