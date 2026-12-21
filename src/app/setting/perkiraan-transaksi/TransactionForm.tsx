'use client';

import { useRef, useState } from 'react';
import { createInitialJournal } from './actions';
import { toast } from '@/components/ui/UIProvider';

export default function TransactionForm({ accounts }: { accounts: any[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [amountDisplay, setAmountDisplay] = useState('');
  const [amountValue, setAmountValue] = useState(0);
  function onAmountChange(v: string) {
    const digits = v.replace(/\D/g, '');
    const num = digits ? Number(digits) : 0;
    setAmountValue(num);
    setAmountDisplay(digits ? `Rp. ${digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : '');
  }

  async function clientAction(formData: FormData) {
    const result = await createInitialJournal(formData);
    if (result.success) {
      formRef.current?.reset();
      toast('Transaksi berhasil disimpan', 'success');
    } else {
      toast('Gagal menyimpan transaksi: ' + result.error, 'error');
    }
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm mb-6">
      <h2 className="text-lg font-bold mb-4">Input Saldo Awal / Transaksi Penyesuaian</h2>
      <form ref={formRef} action={clientAction} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Akun Debit</label>
          <select name="debit_account" required className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm focus:border-green-500 focus:ring-green-500">
            <option value="">Pilih Akun Debit</option>
            {accounts.map((acc) => (
              <option key={acc._id} value={acc._id}>
                {acc.nomor_akun} - {acc.nama}
              </option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">Akun Kredit</label>
          <select name="credit_account" required className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm focus:border-green-500 focus:ring-green-500">
            <option value="">Pilih Akun Kredit</option>
            {accounts.map((acc) => (
              <option key={acc._id} value={acc._id}>
                {acc.nomor_akun} - {acc.nama}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Jumlah (Rp)</label>
          <input 
            type="text" 
            name="amount_display" 
            placeholder="Rp. 0"
            value={amountDisplay}
            onChange={(e) => onAmountChange(e.target.value)}
            className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm focus:border-green-500 focus:ring-green-500" 
            required
          />
          <input type="hidden" name="amount" value={amountValue} />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Keterangan</label>
          <input type="text" name="description" placeholder="Contoh: Saldo Awal Kas" className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm focus:border-green-500 focus:ring-green-500" />
        </div>

        <div className="md:col-span-2">
          <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors">
            Simpan Transaksi
          </button>
        </div>
      </form>
    </div>
  );
}
