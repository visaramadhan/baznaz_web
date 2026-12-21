'use server';

import dbConnect from '@/lib/mongodb';
import { Profile } from '@/models/Profile';
import { revalidatePath } from 'next/cache';

export async function getProfile() {
  // #region debug-point B:get-profile-entry
  (()=>{const fs=require('fs');let u='http://127.0.0.1:7777/event',s='login-mongodb-dns';try{const e=fs.readFileSync('.dbg/login-mongodb-dns.env','utf8');u=e.match(/DEBUG_SERVER_URL=(.+)/)?.[1]||u;s=e.match(/DEBUG_SESSION_ID=(.+)/)?.[1]||s}catch{}fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionId:s,runId:'pre-fix',hypothesisId:'B',location:'src/app/setting/profil/actions.ts:getProfile',msg:'[DEBUG] getProfile called',data:{ts:new Date().toISOString()},ts:Date.now()})}).catch(()=>{});})();
  // #endregion
  try {
    await dbConnect();
    let profile = await Profile.findOne({});
    if (!profile) {
      profile = await Profile.create({
        nama: 'BAZNAS Microfinance Desa',
        alamat: 'Kota Bukittinggi',
        telp: '',
        logo: ''
      });
    }
    return JSON.parse(JSON.stringify(profile));
  } catch (error) {
    // #region debug-point C:get-profile-fallback
    (()=>{const fs=require('fs');let u='http://127.0.0.1:7777/event',s='login-mongodb-dns';try{const e=fs.readFileSync('.dbg/login-mongodb-dns.env','utf8');u=e.match(/DEBUG_SERVER_URL=(.+)/)?.[1]||u;s=e.match(/DEBUG_SESSION_ID=(.+)/)?.[1]||s}catch{}fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionId:s,runId:'post-fix',hypothesisId:'C',location:'src/app/setting/profil/actions.ts:getProfile',msg:'[DEBUG] getProfile fallback profile used',data:{error:error instanceof Error?error.message:String(error)},ts:Date.now()})}).catch(()=>{});})();
    // #endregion
    return {
      nama: 'BAZNAS Microfinance Desa',
      alamat: 'Kota Bukittinggi',
      telp: '',
      logo: ''
    };
  }
}

export async function updateProfile(formData: FormData) {
  await dbConnect();
  const nama = formData.get('nama') as string;
  const alamat = formData.get('alamat') as string;
  const telp = formData.get('telp') as string;
  const logoData = formData.get('logo_data') as string;

  try {
    let profile = await Profile.findOne({});
    if (!profile) {
      profile = new Profile({ nama, alamat, telp });
    } else {
      profile.nama = nama;
      profile.alamat = alamat;
      profile.telp = telp;
    }

    if (logoData && logoData.startsWith('data:image/')) {
      profile.logo = logoData;
    }

    await profile.save();

    revalidatePath('/'); // Update dashboard
    revalidatePath('/setting/profil');
    revalidatePath('/login');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
