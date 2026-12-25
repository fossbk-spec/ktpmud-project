import React, {useEffect,useState} from 'react';
import {Eye,EyeOff} from 'lucide-react';
import {api} from '../api';

// Render masked identity by default. Full number is fetched only on an authorized click.
export default function CccdReveal({masked,endpoint}){
  const [shown,setShown]=useState(false);
  const [full,setFull]=useState(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  useEffect(()=>{setShown(false);setFull(null);setError('')},[endpoint,masked]);
  async function toggle(){
    if(shown){setFull(null);setShown(false);setError('');return;}
    if(busy)return;
    setBusy(true);setError('');
    try {const data=await api(endpoint);setFull(data?.cccd||null);setShown(true)}
    catch(e){setFull(null);setShown(false);setError(e.message||'Không thể xem CCCD')}
    finally{setBusy(false)}
  }
  return <div className="profile-cccd">
    <span className="profile-cccd-value">{shown?(full||'Chưa cập nhật'):(masked||'Chưa cập nhật')}</span>
    {masked&&<button type="button" className="profile-cccd-eye" onClick={toggle} disabled={busy}
      aria-label={shown?'Ẩn số CCCD':'Hiện đầy đủ số CCCD'} aria-pressed={shown}
      title={shown?'Ẩn CCCD':'Xem CCCD'}>{shown?<EyeOff size={17}/>:<Eye size={17}/>}</button>}
    {error&&<span role="alert" className="action-error">{error}</span>}
  </div>;
}
