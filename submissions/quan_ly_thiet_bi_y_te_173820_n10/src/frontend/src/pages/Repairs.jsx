import React,{useState} from 'react';
import {api,date,numeric,valueOf} from '../api';
import {Action,ErrorText,Form,Page,Panel,SelectInput,Spinner,State,Table,TextArea,TextInput,options,useLoad} from '../components/UI';
export default function RepairsPage({user}){
  const staff=user.role==='CLINIC_STAFF';const vttb=['VTTB_HEAD','VTTB_STAFF'].includes(user.role);const head=user.role==='VTTB_HEAD';const tech=user.role==='TECHNICIAN';
  const {data,loading,error,reload}=useLoad({repairs:'/repairs',devices:'/devices',...(vttb?{users:'/users'}:{})});
  const [selectedId,setSelectedId]=useState(null),repairs=data.repairs||[],devices=data.devices||[],selected=repairs.find(r=>r.id===selectedId);
  const technicianOptions=options((data.users||[]).filter(u=>u.role==='TECHNICIAN'&&u.enabled),'fullName');
  return <Page title="Báo hỏng & sửa chữa" description="Theo dõi từ lúc báo lỗi, đánh dấu khẩn, xét phương án, giao kỹ thuật đến phòng sử dụng xác nhận hoàn tất.">
    <ErrorText error={error}/>{loading?<Spinner/>:<><Panel title="Phiếu báo hỏng"><Table headers={['Mã phiếu','Ưu tiên','Thiết bị','Phòng','Thời gian','Trạng thái','Phụ trách','Xử lý']}
      rows={repairs.map(r=>[`#${r.id}`,r.urgent?<span className="urgent-text">KHẨN</span>:'Thường',`${r.deviceCode} · ${r.deviceName}`,r.roomName,date(r.createdAt),<State value={r.status} urgent={r.urgent}/>,r.assignedName||'Chưa phân công',
      <button className="button-text" onClick={()=>setSelectedId(selectedId===r.id?null:r.id)}>{selectedId===r.id?'Ẩn':'Chi tiết'}</button>])}/></Panel>
      {selected&&<Panel title={`Phiếu #${selected.id} · ${selected.deviceName}`}><p><strong>Mô tả lỗi:</strong> {selected.description}</p>
        
        {selected.proposal&&<p>Phương án: <strong>{selected.proposal==='REPAIR'?'Gửi sửa chữa':'Điều chuyển thiết bị thay thế'}</strong></p>}
        {selected.workNotes&&<p>Nội dung xử lý: {selected.workNotes}</p>}{selected.result&&<p>Kết quả: {selected.result}</p>}
        {vttb&&selected.status==='NEW'&&<div className="form-section"><h3>Tiếp nhận và đề xuất phương án</h3><Form button="Gửi trưởng phòng duyệt" onSubmit={async f=>{const b=valueOf(f);
          await api(`/repairs/${selected.id}/assess`,{method:'POST',body:{proposal:b.proposal,replacementDeviceId:numeric(b.replacementDeviceId)}});reload()}}>
          <SelectInput label="Phương án" name="proposal" required options={[{value:'REPAIR',label:'Sửa chữa'},{value:'REPLACE',label:'Điều chuyển thiết bị thay thế'}]}/>
          <SelectInput label="Thiết bị thay thế (chỉ cần khi chọn điều chuyển)" name="replacementDeviceId" options={options(devices.filter(d=>d.status==='IN_STOCK'))}/>
        </Form></div>}
        {head&&selected.status==='ASSESSED'&&<div className="form-section"><h3>Phê duyệt phương án</h3>
          <Action feedback success onClick={async()=>{await api(`/repairs/${selected.id}/approve`,{method:'POST',body:{approve:true}});reload()}}>Phê duyệt</Action>{' '}
          <Action feedback danger onClick={async()=>{const note=prompt('Lý do từ chối');if(note===null)return false;await api(`/repairs/${selected.id}/approve`,{method:'POST',body:{approve:false,note}});reload()}}>Từ chối</Action>
        </div>}
        {vttb&&selected.status==='APPROVED'&&<div className="form-section"><h3>Giao kỹ thuật</h3><Form button="Giao công việc" onSubmit={async f=>{
          const b=valueOf(f);await api(`/repairs/${selected.id}/assign`,{method:'POST',body:{technicianId:numeric(b.technicianId)}});reload()}}>
          <SelectInput label="Kỹ thuật viên" name="technicianId" required options={technicianOptions}/>
        </Form></div>}
        {tech&&['ASSIGNED','IN_PROGRESS'].includes(selected.status)&&<div className="form-section"><h3>Nhật ký sửa chữa của kỹ thuật viên</h3>
          <Form button="Lưu tiến độ" onSubmit={async f=>{const b=valueOf(f);
            await api(`/repairs/${selected.id}/work`,{method:'POST',body:{notes:b.notes,result:b.result,finished:Boolean(b.finished)}});reload()}}>
            <TextArea label="Kiểm tra / nội dung sửa chữa" name="notes" required/><TextArea label="Kết quả" name="result"/>
            <label className="field checkbox-field"><input type="checkbox" name="finished"/> Đã xong, gửi phòng sử dụng xác nhận</label>
          </Form></div>}
        {staff&&selected.status==='WAITING_CONFIRM'&&<div className="form-section"><h3>Phòng xác nhận</h3><Action feedback success onClick={async()=>{if(!confirm('Xác nhận đã nhận lại và thiết bị hoạt động?'))return false;
          await api(`/repairs/${selected.id}/confirm`,{method:'POST'});reload()}}>Xác nhận hoàn tất</Action></div>}
      </Panel>}
      {staff&&<Panel title="Báo thiết bị hỏng"><Form button="Gửi báo hỏng" onSubmit={async f=>{const b=valueOf(f);
        await api('/repairs',{method:'POST',body:{deviceId:numeric(b.deviceId),description:b.description,urgent:Boolean(b.urgent)}});reload()}}>
        <SelectInput label="Thiết bị phòng đang sử dụng" name="deviceId" required options={devices.filter(d=>d.roomId!=null&&d.status!=='OUT_OF_SERVICE').map(d=>({value:d.id,label:`${d.code} · ${d.name} (${d.roomName})`}))}/>
        <TextArea label="Mô tả sự cố" name="description" required/>
        <label className="field checkbox-field"><input type="checkbox" name="urgent"/> Đánh dấu KHẨN (cần xử lý gấp)</label>
      </Form></Panel>}
    </>}
  </Page>;
}
