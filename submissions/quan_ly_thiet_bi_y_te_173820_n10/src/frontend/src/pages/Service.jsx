import React,{useState} from 'react';
import {api,dateOnly,localDate,numeric,valueOf} from '../api';
import {Action,ErrorText,Form,Page,Panel,SelectInput,Spinner,State,Table,TextArea,TextInput,options,useLoad} from '../components/UI';
export default function ServicePage({user}){
  const admin=['VTTB_HEAD','VTTB_STAFF'].includes(user.role),tech=user.role==='TECHNICIAN';
  const {data,error,loading,reload}=useLoad({tasks:'/service/tasks',...(admin||user.role==='DIRECTOR'?{due:'/service/due'}:{}),...(admin?{devices:'/devices',users:'/users'}:{})});
  const [selected,setSelected]=useState(null);const tasks=data.tasks||[],task=tasks.find(t=>t.id===selected);
  return <Page title="Bảo dưỡng & kiểm định" description="Lịch đến hạn được thiết lập theo từng thiết bị. Mỗi lần kỹ thuật thực hiện sẽ được thêm vào lịch sử của thiết bị.">
    <ErrorText error={error}/>{loading?<Spinner/>:<>
      {(admin||user.role==='DIRECTOR')&&<Panel title="Sắp đến hạn trong 30 ngày (gồm các việc quá hạn)"><Table headers={['Thiết bị','Công việc','Ngày hạn']} rows={(data.due||[]).map(d=>[`${d.deviceCode} · ${d.deviceName}`,d.kind==='MAINTENANCE'?'Bảo dưỡng':'Kiểm định',dateOnly(d.dueDate)])}/></Panel>}
      <Panel title="Công việc kỹ thuật"><Table headers={['Mã','Thiết bị','Loại','Người thực hiện','Hạn','Trạng thái','Thao tác']} rows={tasks.map(t=>[
        `#${t.id}`,`${t.deviceCode} · ${t.deviceName}`,t.kind==='MAINTENANCE'?'Bảo dưỡng':'Kiểm định',t.assignedName,dateOnly(t.dueDate),<State value={t.status}/>,
        tech&&t.status==='OPEN'?<button className="button-text" onClick={()=>setSelected(selected===t.id?null:t.id)}>Ghi kết quả</button>:t.performedDate?dateOnly(t.performedDate):'—'
      ])}/></Panel>
      {tech&&task&&task.status==='OPEN'&&<Panel title={`Ghi kết quả công việc #${task.id}`}>
        <Form button="Hoàn tất công việc" onSubmit={async f=>{const b=valueOf(f);await api(`/service/tasks/${task.id}/complete`,{method:'POST',body:b});setSelected(null);reload()}}>
          <TextInput label="Ngày thực hiện" name="performedDate" type="date" defaultValue={localDate()} required/>
          <TextArea label="Nội dung thực hiện" name="notes" required/>
          <TextArea label="Kết quả" name="result" required/>
        </Form></Panel>}
      {admin&&<Panel title="Phân công bảo dưỡng / kiểm định"><Form button="Giao công việc" onSubmit={async f=>{const b=valueOf(f);
        await api('/service/tasks',{method:'POST',body:{deviceId:numeric(b.deviceId),technicianId:numeric(b.technicianId),kind:b.kind,dueDate:b.dueDate}});reload()}}>
        <SelectInput label="Thiết bị" name="deviceId" required options={options((data.devices||[]).filter(d=>d.status!=='OUT_OF_SERVICE'))}/>
        <SelectInput label="Loại công việc" name="kind" required options={[{value:'MAINTENANCE',label:'Bảo dưỡng'},{value:'INSPECTION',label:'Kiểm định / hiệu chuẩn'}]}/>
        <SelectInput label="Kỹ thuật viên" name="technicianId" required options={options((data.users||[]).filter(u=>u.role==='TECHNICIAN'&&u.enabled),'fullName')}/>
        <TextInput label="Ngày đến hạn" name="dueDate" type="date" defaultValue={localDate()} required/>
      </Form></Panel>}
    </>}
  </Page>;
}
