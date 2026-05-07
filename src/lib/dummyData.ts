import { Project } from '@/types';

export function generateDummyData(): Project {
  const projectId = crypto.randomUUID();
  
  const criteria = [
    { id: crypto.randomUUID(), name: 'Harga', weight: 30, type: 'cost' as const, order: 0 },
    { id: crypto.randomUUID(), name: 'Kinerja', weight: 25, type: 'benefit' as const, order: 1 },
    { id: crypto.randomUUID(), name: 'RAM', weight: 20, type: 'benefit' as const, order: 2 },
    { id: crypto.randomUUID(), name: 'Storage', weight: 15, type: 'benefit' as const, order: 3 },
    { id: crypto.randomUUID(), name: 'Berat', weight: 10, type: 'cost' as const, order: 4 },
  ];
  
  const alternatives = [
    {
      id: crypto.randomUUID(),
      name: 'Laptop A',
      scores: {
        [criteria[0].id]: 15000000,
        [criteria[1].id]: 85,
        [criteria[2].id]: 16,
        [criteria[3].id]: 512,
        [criteria[4].id]: 1.5,
      },
    },
    {
      id: crypto.randomUUID(),
      name: 'Laptop B',
      scores: {
        [criteria[0].id]: 12000000,
        [criteria[1].id]: 78,
        [criteria[2].id]: 8,
        [criteria[3].id]: 256,
        [criteria[4].id]: 1.8,
      },
    },
    {
      id: crypto.randomUUID(),
      name: 'Laptop C',
      scores: {
        [criteria[0].id]: 20000000,
        [criteria[1].id]: 95,
        [criteria[2].id]: 32,
        [criteria[3].id]: 1024,
        [criteria[4].id]: 1.2,
      },
    },
    {
      id: crypto.randomUUID(),
      name: 'Laptop D',
      scores: {
        [criteria[0].id]: 18000000,
        [criteria[1].id]: 90,
        [criteria[2].id]: 16,
        [criteria[3].id]: 512,
        [criteria[4].id]: 1.4,
      },
    },
  ];
  
  return {
    id: projectId,
    name: 'Pemilihan Laptop Terbaik',
    description: 'Studi kasus pemilihan laptop berdasarkan kriteria harga, kinerja, RAM, storage, dan berat',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    criteria,
    alternatives,
    history: [],
  };
}