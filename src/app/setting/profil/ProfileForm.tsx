'use client';

import { useRef, useState } from 'react';
import { updateProfile } from './actions';
import { toast } from '@/components/ui/UIProvider';

async function compressImage(file: File, maxSize = 512, quality = 0.85): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > height && width > maxSize) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else if (height >= width && height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas tidak didukung browser ini'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const isPng = file.type === 'image/png';
        resolve(canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Gagal membaca gambar'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('Gagal membaca file'));
    reader.readAsDataURL(file);
  });
}

export default function ProfileForm({ initialData }: { initialData: any }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [logoPreview, setLogoPreview] = useState<string>(initialData.logo || '');
  const [logoData, setLogoData] = useState<string>('');
  const [processing, setProcessing] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      toast('Hanya file PNG dan JPG yang diperbolehkan', 'warning');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast('Ukuran file maksimal 5MB', 'warning');
      e.target.value = '';
      return;
    }

    setProcessing(true);
    try {
      const dataUrl = await compressImage(file);
      setLogoData(dataUrl);
      setLogoPreview(dataUrl);
    } catch (err: any) {
      toast('Gagal memproses logo: ' + err.message, 'error');
    } finally {
      setProcessing(false);
    }
  }

  async function clientAction(formData: FormData) {
    const result = await updateProfile(formData);
    if (result.success) {
      toast('Profil berhasil diperbarui', 'success');
    } else {
      toast('Gagal memperbarui profil: ' + result.error, 'error');
    }
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <h2 className="text-lg font-bold mb-4">Edit Profil Lembaga</h2>
      <form ref={formRef} action={clientAction} className="grid grid-cols-1 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Nama Lembaga</label>
          <input type="text" name="nama" defaultValue={initialData.nama} required className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm focus:border-green-500 focus:ring-green-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Alamat</label>
          <textarea name="alamat" defaultValue={initialData.alamat} required className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm focus:border-green-500 focus:ring-green-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">No. Telepon</label>
          <input type="text" name="telp" defaultValue={initialData.telp} className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm focus:border-green-500 focus:ring-green-500" />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">Logo</label>
          <div className="mt-2 flex items-center gap-4">
            <div className="w-20 h-20 bg-gray-100 rounded border flex items-center justify-center overflow-hidden">
              {logoPreview ? (
                <img src={logoPreview} alt="Logo" className="w-full h-full object-contain" />
              ) : (
                <span className="text-xs text-gray-400">No Logo</span>
              )}
            </div>
            <div className="flex-1">
              <input 
                type="file" 
                accept=".png, .jpg, .jpeg"
                onChange={handleFileChange}
                disabled={processing}
                className="block w-full text-sm text-gray-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-md file:border-0
                  file:text-sm file:font-semibold
                  file:bg-green-50 file:text-green-700
                  hover:file:bg-green-100"
              />
              <input type="hidden" name="logo_data" value={logoData} />
              <p className="text-xs text-gray-500 mt-1">
                {processing ? 'Memproses logo...' : 'Upload logo baru (PNG/JPG) untuk mengganti. Otomatis dikompres.'}
              </p>
            </div>
          </div>
        </div>
        
        <div>
          <button type="submit" disabled={processing} className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 transition-colors">
            Simpan Perubahan
          </button>
        </div>
      </form>
    </div>
  );
}
