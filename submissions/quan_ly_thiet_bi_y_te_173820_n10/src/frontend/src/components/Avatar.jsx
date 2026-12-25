import React, {useEffect,useState} from 'react';
import {session} from '../api';

export default function Avatar({user,size='md'}){
  const [src,setSrc]=useState(null);
  useEffect(()=>{
    if(!user?.id||!user?.avatarVersion){setSrc(null);return;}
    const controller=new AbortController();let blobUrl=null;
    fetch(`/api/users/${user.id}/avatar`,{signal:controller.signal,headers:{Authorization:`Bearer ${session.get()}`}})
      .then(r=>{if(!r.ok)throw new Error('Image unavailable');return r.blob()})
      .then(blob=>{if(!controller.signal.aborted){blobUrl=URL.createObjectURL(blob);setSrc(blobUrl)}})
      .catch(()=>{if(!controller.signal.aborted)setSrc(null)});
    return ()=>{controller.abort();if(blobUrl)URL.revokeObjectURL(blobUrl)};
  },[user?.id,user?.avatarVersion]);
  const initials=(user?.fullName||'NV').trim().split(/\s+/).slice(-2).map(x=>x[0]).join('').toUpperCase();
  return <span className={`person-avatar person-avatar-${size}`} aria-label={`Ảnh đại diện ${user?.fullName||''}`}>
    {src?<img src={src} alt=""/>:<span aria-hidden="true">{initials}</span>}
  </span>;
}
