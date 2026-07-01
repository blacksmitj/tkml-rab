import { RABTemplate } from './types';

export const templates: RABTemplate[] = [
  {
    id: 'laundry',
    name: 'Laundry Kiloan Premium',
    type: 'non-retail',
    description: 'Template usaha laundry dengan fokus peralatan mesin cuci & pengering besar (Tipe 1 - Non Retail). Status: Valid.',
    items: [
      {
        id: 'l1',
        name: 'Mesin Cuci Front Load 10kg',
        quantity: 2,
        unit: 'Unit',
        unitPrice: 3500000,
        total: 7000000,
        category: 'A',
        notes: 'Peralatan utama pencucian'
      },
      {
        id: 'l2',
        name: 'Mesin Pengering Gas (Dryer)',
        quantity: 1,
        unit: 'Unit',
        unitPrice: 3000000,
        total: 3000000,
        category: 'A',
        notes: 'Pengering pakaian kapasitas besar'
      },
      {
        id: 'l3',
        name: 'Deterjen Cair Laundry Premium',
        quantity: 10,
        unit: 'Jerigen',
        unitPrice: 120000,
        total: 1200000,
        category: 'B',
        notes: 'Bahan habis pakai cuci'
      },
      {
        id: 'l4',
        name: 'Pewangi & Pelembut Konsentrat',
        quantity: 10,
        unit: 'Jerigen',
        unitPrice: 100000,
        total: 1000000,
        category: 'B',
        notes: 'Pewangi finishing pakaian'
      },
      {
        id: 'l5',
        name: 'Plastik Packing Laundry Berbagai Ukuran',
        quantity: 25,
        unit: 'Kg',
        unitPrice: 20000,
        total: 500000,
        category: 'B',
        notes: 'Kemasan pelindung baju bersih'
      },
      {
        id: 'l6',
        name: 'Upah Pekerja Operasional',
        quantity: 1,
        unit: 'Bulan',
        unitPrice: 1500000,
        total: 1500000,
        category: 'C',
        notes: 'Upah bulanan 1 karyawan standby'
      },
      {
        id: 'l7',
        name: 'Sewa Kios Operasional Laundry',
        quantity: 1,
        unit: 'Bulan',
        unitPrice: 500000,
        total: 500000,
        category: 'C',
        notes: 'Sewa tempat usaha (maksimal 1 bulan)'
      },
      {
        id: 'l8',
        name: 'Banner Promosi Usaha Binaan Kemnaker',
        quantity: 2,
        unit: 'Pcs',
        unitPrice: 100000,
        total: 200000,
        category: 'D',
        notes: 'Mencantumkan logo Kemnaker dan tulisan Binaan Kementerian Ketenagakerjaan'
      },
      {
        id: 'l9',
        name: 'Brosur & Flier Penawaran Laundry',
        quantity: 100,
        unit: 'Lembar',
        unitPrice: 1000,
        total: 100000,
        category: 'D',
        notes: 'Promosi offline mencantumkan logo Kemnaker'
      }
    ]
  },
  {
    id: 'kuliner',
    name: 'Rice Box & Katering Rumahan',
    type: 'retail',
    description: 'Template usaha retail makanan, kebutuhan bahan baku lebih besar dari alat (Tipe 2 - Retail). Status: Valid.',
    items: [
      {
        id: 'k1',
        name: 'Showcase Cooler Minuman',
        quantity: 1,
        unit: 'Unit',
        unitPrice: 3500000,
        total: 3500000,
        category: 'A',
        notes: 'Pendingin minuman & bahan makanan'
      },
      {
        id: 'k2',
        name: 'Blender Heavy Duty untuk Bumbu',
        quantity: 1,
        unit: 'Unit',
        unitPrice: 1500000,
        total: 1500000,
        category: 'A',
        notes: 'Peralatan dapur penghalus bumbu'
      },
      {
        id: 'k3',
        name: 'Tablet Android Kasir',
        quantity: 1,
        unit: 'Unit',
        unitPrice: 2000000,
        total: 2000000,
        category: 'A',
        notes: 'Tablet kasir utama (28.5% dari Peralatan Usaha, di bawah limit 30%)'
      },
      {
        id: 'k4',
        name: 'Bahan Baku Daging & Bumbu Kering',
        quantity: 100,
        unit: 'Pack',
        unitPrice: 45000,
        total: 4500000,
        category: 'B',
        notes: 'Bahan baku utama masakan'
      },
      {
        id: 'k5',
        name: 'Kemasan Rice Box Custom Printing',
        quantity: 1000,
        unit: 'Pcs',
        unitPrice: 1500,
        total: 1500000,
        category: 'B',
        notes: 'Bahan penunjang kemasan box makanan'
      },
      {
        id: 'k6',
        name: 'Upah Asisten Dapur / Pekerja Harian',
        quantity: 20,
        unit: 'Hari',
        unitPrice: 65000,
        total: 1300000,
        category: 'C',
        notes: 'Upah tenaga harian masak'
      },
      {
        id: 'k7',
        name: 'Stiker Segel Box Binaan Kemnaker',
        quantity: 500,
        unit: 'Pcs',
        unitPrice: 400,
        total: 200000,
        category: 'D',
        notes: 'Mencantumkan logo Kemnaker dan tulisan Binaan Kemnaker'
      }
    ]
  },
  {
    id: 'desain',
    name: 'Jasa Desain Grafis & Cetak',
    type: 'non-retail',
    description: 'Template usaha studio kreatif digital/jasa. Memerlukan alat pendukung IT tinggi (Tipe 1 - Non Retail). Status: Valid.',
    items: [
      {
        id: 'd1',
        name: 'Komputer Desktop Editing Core i7',
        quantity: 1,
        unit: 'Unit',
        unitPrice: 8500000,
        total: 8500000,
        category: 'A',
        notes: 'Komputer utama workstation'
      },
      {
        id: 'd2',
        name: 'Lisensi Adobe Creative Cloud 1 Tahun',
        quantity: 1,
        unit: 'Lisensi',
        unitPrice: 2000000,
        total: 2000000,
        category: 'A',
        notes: 'Perangkat lunak profesional desain'
      },
      {
        id: 'd3',
        name: 'Kertas Foto Glossy & Bahan Cetak A3',
        quantity: 15,
        unit: 'Pack',
        unitPrice: 150000,
        total: 2250000,
        category: 'B',
        notes: 'Bahan baku habis pakai untuk cetak'
      },
      {
        id: 'd4',
        name: 'Tinta Printer Art Paper CMYK',
        quantity: 4,
        unit: 'Botol',
        unitPrice: 125000,
        total: 500000,
        category: 'B',
        notes: 'Tinta penunjang printer studio'
      },
      {
        id: 'd5',
        name: 'Upah Asisten Desainer Lepas',
        quantity: 10,
        unit: 'Proyek',
        unitPrice: 150000,
        total: 1500000,
        category: 'C',
        notes: 'Upah tenaga harian/freelance'
      },
      {
        id: 'd6',
        name: 'X-Banner Informasi Binaan Kemnaker',
        quantity: 2,
        unit: 'Unit',
        unitPrice: 125000,
        total: 250000,
        category: 'D',
        notes: 'Media promosi resmi berlogo Kemnaker'
      }
    ]
  },
  {
    id: 'invalid-laundry',
    name: 'Laundry Bermasalah (Deteksi Error)',
    type: 'non-retail',
    description: 'Template simulasi yang sengaja diisi item-item melanggar aturan PRD untuk menunjukkan kemampuan deteksi error sistem. Status: Melanggar.',
    items: [
      {
        id: 'il1',
        name: 'Sepeda Motor Roda Dua Bekas',
        quantity: 1,
        unit: 'Unit',
        unitPrice: 7500000,
        total: 7500000,
        category: 'A',
        notes: 'Kendaraan bermotor (DILARANG KERAS)'
      },
      {
        id: 'il2',
        name: 'Handphone Android Canggih',
        quantity: 1,
        unit: 'Unit',
        unitPrice: 4000000,
        total: 4000000,
        category: 'A',
        notes: 'Nilai melebihi 30% dari total Peralatan (Maksimal diperbolehkan Rp3.450.000)'
      },
      {
        id: 'il3',
        name: 'Deterjen Curah',
        quantity: 5,
        unit: 'Jerigen',
        unitPrice: 100000,
        total: 500000,
        category: 'B',
        notes: 'Bahan habis pakai'
      },
      {
        id: 'il4',
        name: 'Snack & Konsumsi Rapat Pengurus',
        quantity: 1,
        unit: 'Paket',
        unitPrice: 500000,
        total: 500000,
        category: 'B',
        notes: 'Makanan & Konsumsi (DILARANG)'
      },
      {
        id: 'il5',
        name: 'Upah Renovasi Dinding / Cat Ruko',
        quantity: 1,
        unit: 'Paket',
        unitPrice: 1000000,
        total: 1000000,
        category: 'C',
        notes: 'Upah renovasi / jasa pembangunan (DILARANG)'
      },
      {
        id: 'il6',
        name: 'Tagihan Listrik & Internet Bulanan',
        quantity: 1,
        unit: 'Bulan',
        unitPrice: 1000000,
        total: 1000000,
        category: 'C',
        notes: 'Tagihan utilitas (DILARANG)'
      },
      {
        id: 'il7',
        name: 'Banner Promosi Kiloan Biasa',
        quantity: 5,
        unit: 'Pcs',
        unitPrice: 100000,
        total: 500000,
        category: 'D',
        notes: 'Promosi tanpa tulisan Binaan atau logo Kemnaker (Peringatan)'
      }
    ]
  }
];
