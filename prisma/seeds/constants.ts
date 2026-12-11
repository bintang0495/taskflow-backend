import { v5 as uuidv5 } from 'uuid';

// Namespace tetap. Jangan diubah setelah dipakai: semua ID turunan ikut berubah.
const SEED_NAMESPACE = '8a0c6f52-3b1e-4d2a-9f47-1c5e7b9d2a60';
export const seedId = (key: string) => uuidv5(key, SEED_NAMESPACE);

export const IDS = {
  // ID lama: biarkan sama persis dengan yang sudah ada di database Anda
  org: '11111111-1111-1111-1111-111111111111',
  task: '22222222-2222-2222-2222-222222222222',
  // ID baru: diturunkan dari nama, bukan diketik manual
  users: {
    owner: seedId('user:owner@majujaya.com'),
    admin: seedId('user:admin@majujaya.com'),
    member: seedId('user:member@majujaya.com'),
  },
  members: {
    owner: seedId('member:owner@majujaya.com'),
    admin: seedId('member:admin@majujaya.com'),
    member: seedId('member:member@majujaya.com'),
  },
};

// Password dummy khusus development. Jangan pernah dipakai di lingkungan nyata.
export const DEV_PASSWORD = 'Password123!';