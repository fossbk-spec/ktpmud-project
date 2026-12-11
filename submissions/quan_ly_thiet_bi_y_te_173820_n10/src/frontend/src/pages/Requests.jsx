import React,{useState} from 'react';
import FilterSelect from '../components/FilterSelect'; // TH-FILTER-LUCIAN-413-20261128
import {api,date,number,numeric,status,valueOf} from '../api';
import {Action,ErrorText,Form,Page,Panel,SaveButton,SelectInput,Spinner,State,Table,TextArea,TextInput,options,useLoad} from '../components/UI';
import {showMinimumBusy,SUCCESS_MS,timeNow} from '../components/saveTiming';
function AllocationEditor({available,callback,button,onCompleted}){
  const [values,setValues]=useState({});const [busy,setBusy]=useState(false);const [saved,setSaved]=useState(false);const [error,setError]=useState('');
  const valid=available.filter(l=>Number(values[l.lotId])>0).map(l=>({lotId:l.lotId,quantity:Number(values[l.lotId])}));
  return <div className="alloc-editor">
    {available.map(l=><label key={l.lotId} className="alloc-row"><span><strong>{l.lotCode}</strong><small>Hạn {l.expiryDate||'không xác định'} · Tối đa {number(l.maximum)}</small></span>
      <input aria-label={`Số lượng lô ${l.lotCode}`} type="number" min="0" max={l.maximum} value={values[l.lotId]??0} onChange={e=>setValues(v=>({...v,[l.lotId]:e.target.value}))}/></label>)}
    {error&&<p className="error" role="alert">{error}</p>}<SaveButton type="button" phase={busy?'busy':saved?'ok':'idle'} disabled={valid.length===0} onClick={async()=>{
      if(busy||saved)return;const started=timeNow();setBusy(true);setError('');try{await callback(valid);await showMinimumBusy(started);setValues({});setSaved(true);setTimeout(()=>{setSaved(false);onCompleted?.();},SUCCESS_MS);}catch(e){setError(e.message)}finally{setBusy(false)}
    }}>{button} ({number(valid.reduce((s,l)=>s+l.quantity,0))})</SaveButton>
  </div>;
}
export default function RequestsPage({user}){
  const canRequest=user.role==='CLINIC_STAFF';const canPropose=['VTTB_HEAD','VTTB_STAFF'].includes(user.role);const canApprove=user.role==='VTTB_HEAD';
  const {data,error,loading,reload}=useLoad({requests:'/material-requests',items:'/supplies/items',lots:'/supplies/lots',rooms:'/rooms',...(canPropose?{stocks:'/supplies/stocks'}:{})});
  const [selectedId,setSelectedId]=useState(null);const [filter,setFilter]=useState('ALL');
  const requests=data.requests||[],items=data.items||[],lots=data.lots||[],stocks=data.stocks||[],rooms=data.rooms||[],selected=requests.find(r=>r.id===selectedId);
  const alloc=(selected?.allocations)||[];
  const proposedLots=lots.filter(l=>l.itemId===selected?.itemId).map(l=>({...l,lotId:l.id,maximum:stocks.filter(s=>s.lotId===l.id&&s.locationKey==='WAREHOUSE').reduce((a,x)=>a+x.quantity,0)}))
    .filter(l=>l.maximum>0).sort((a,b)=>(a.expiryDate||'9999').localeCompare(b.expiryDate||'9999'));
  const issueLots=alloc.filter(a=>a.proposedQty>0).map(a=>({...a,maximum:Math.min(a.proposedQty,stocks.filter(s=>s.lotId===a.lotId&&s.locationKey==='WAREHOUSE').reduce((n,s)=>n+s.quantity,0))}));
  const receiveLots=alloc.filter(a=>a.issuedQty>a.receivedQty).map(a=>({...a,maximum:a.issuedQty-a.receivedQty}));
  return <Page title="Yêu cầu cấp vật tư" description="Luồng: phòng yêu cầu → VTTBYT đề xuất lô → Trưởng phòng duyệt → xuất kho → phòng xác nhận lượng thực nhận.">
    <ErrorText error={error}/>{loading?<Spinner/>:<>
      <Panel title="Danh sách yêu cầu" actions={<FilterSelect aria-label="Lọc trạng thái" className="filter-field" value={filter} onChange={e=>setFilter(e.target.value)}><option value="ALL">Tất cả trạng thái</option>
        {['NEW','PROPOSED','APPROVED','ISSUED','PARTIAL_RECEIVED','RECEIVED','REJECTED'].map(s=><option key={s} value={s}>{status(s)}</option>)}</FilterSelect>}>
        <Table headers={['Mã','Phòng','Vật tư','Yêu cầu','Đề xuất','Duyệt','Thực xuất','Thực nhận','Trạng thái','Chi tiết']} rows={requests.filter(r=>filter==='ALL'||r.status===filter).map(r=>[
          `#${r.id}`,r.roomName,r.itemName,number(r.requestedQty),number(r.proposedQty),number(r.approvedQty),number(r.issuedQty),number(r.receivedQty),<State value={r.status}/>,
          <button className="button-text button-detail" onClick={()=>setSelectedId(selectedId===r.id?null:r.id)}>{r.id===selectedId?'Thu gọn':'Xử lý'}</button>
        ])}/>
      </Panel>
      {selected&&<Panel title={`Phiếu #${selected.id} · ${selected.itemName} · ${selected.roomName}`}>
        
        <Table headers={['Lô','Hạn dùng','Đề xuất','Thực xuất','Thực nhận']} rows={alloc.map(a=>[a.lotCode,a.expiryDate||'—',a.proposedQty,a.issuedQty,a.receivedQty])}/>
        {canPropose&&selected.status==='NEW'&&<><h3>Đề xuất cấp theo lô</h3><AllocationEditor key={'propose'+selected.id} available={proposedLots} button="Gửi đề xuất" onCompleted={reload} callback={async list=>{
          await api(`/material-requests/${selected.id}/propose`,{method:'POST',body:{allocations:list}})}}/></>}
        {canApprove&&selected.status==='PROPOSED'&&<><h3>Duyệt cấp</h3><Form button="Duyệt số lượng" onSubmit={async f=>{const b=valueOf(f);
          await api(`/material-requests/${selected.id}/approve`,{method:'POST',body:{quantity:numeric(b.quantity)}});reload()}}>
          <TextInput label={`Số lượng duyệt (tối đa ${selected.proposedQty})`} name="quantity" type="number" min={1} max={selected.proposedQty} defaultValue={selected.proposedQty} required/>
        </Form><Action feedback danger onClick={async()=>{const reason=prompt('Lý do từ chối');if(reason===null)return false;
          await api(`/material-requests/${selected.id}/reject`,{method:'POST',body:{reason}});reload()}}>Từ chối yêu cầu</Action></>}
        {canPropose&&selected.status==='APPROVED'&&<><h3>Ghi thực xuất từ kho</h3><AllocationEditor key={'issue'+selected.id} available={issueLots} button="Xác nhận xuất kho" onCompleted={reload} callback={async list=>{
          await api(`/material-requests/${selected.id}/issue`,{method:'POST',body:{allocations:list}})}}/></>}
        {canRequest&&['ISSUED','PARTIAL_RECEIVED'].includes(selected.status)&&<><h3>Xác nhận số lượng thực nhận theo lô</h3>
          <AllocationEditor key={'receive'+selected.id} available={receiveLots} button="Xác nhận đã nhận" onCompleted={reload} callback={async list=>{
            await api(`/material-requests/${selected.id}/receive`,{method:'POST',body:{allocations:list}})}}/>
          </>}
      </Panel>}
      {canRequest&&<Panel title="Yêu cầu cấp thêm vật tư"><Form button="Gửi yêu cầu" onSubmit={async f=>{const b=valueOf(f);
        await api('/material-requests',{method:'POST',body:{roomId:numeric(b.roomId),itemId:numeric(b.itemId),quantity:numeric(b.quantity),note:b.note}});reload()}}>
          <SelectInput label="Phòng nhận" name="roomId" required options={options(rooms)}/>
          <SelectInput label="Mặt hàng" name="itemId" required options={options(items)}/>
          <TextInput label="Số lượng cần" name="quantity" type="number" min={1} required/>
          <TextArea label="Ghi chú" name="note"/>
        </Form></Panel>}
    </>}
  </Page>;
}
