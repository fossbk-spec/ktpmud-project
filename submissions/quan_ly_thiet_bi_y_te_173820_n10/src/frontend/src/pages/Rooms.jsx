import React,{useState} from 'react';
import FilterSelect from '../components/FilterSelect'; // TH-FILTER-LUCIAN-413-20261128
import {api,localDate,numeric,valueOf,dateOnly,genderNames} from '../api';
import {Action,ErrorText,Form,Page,Panel,Pill,SaveButton,SelectInput,Spinner,Table,TextInput,options,useLoad} from '../components/UI';
import DatePicker from '../components/DatePicker';
import {showMinimumBusy,SUCCESS_MS,timeNow} from '../components/saveTiming';

const AREAS=['Lâm sàng','Cận lâm sàng','Cấp cứu','Lưu bệnh nhân','Sảnh tiếp đón','Phòng dược'];

function EndAssignmentDialog({assignment,onClose,reload}){
  const [toDate,setToDate]=useState(localDate());
  const [busy,setBusy]=useState(false),[saved,setSaved]=useState(false),[error,setError]=useState('');
  async function finish(){
    const started=timeNow();setBusy(true);setError('');
    try{await api(`/assignments/${assignment.id}/end`,{method:'POST',body:{toDate}});await showMinimumBusy(started);setSaved(true);reload();setTimeout(onClose,SUCCESS_MS)}
    catch(err){setError(err.message)}finally{setBusy(false)}
  }
  return <div className="modal-backdrop" onClick={e=>{if(e.target===e.currentTarget&&!busy)onClose()}}>
    <section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-assignment-title">
      <h2 id="confirm-assignment-title">Xác nhận kết thúc phân công</h2>
      <p>Bạn có chắc chắn với thao tác kết thúc phân công của <strong>{assignment.employeeName}</strong> tại {assignment.roomName} – {assignment.shiftName}?</p>
      <label className="field"><span>Ngày kết thúc</span><DatePicker aria-label="Ngày kết thúc phân công" value={toDate} min={assignment.fromDate} max={assignment.toDate||undefined} onChange={e=>setToDate(e.target.value)}/></label>
      <ErrorText error={error}/>
      <div className="dialog-actions"><button type="button" className="button-secondary" disabled={busy} onClick={onClose}>Quay lại</button>
        <SaveButton type="button" className="dialog-danger" phase={busy?'busy':saved?'ok':'idle'} disabled={!toDate} onClick={finish}>Đồng ý</SaveButton></div>
    </section>
  </div>;
}

export default function RoomsPage({user}){
  const head=user.role==='VTTB_HEAD',clinic=user.role==='CLINIC_STAFF',viewer=['DIRECTOR','VTTB_HEAD','VTTB_STAFF'].includes(user.role);
  const [roomFilter,setRoomFilter]=useState(''),[shiftFilter,setShiftFilter]=useState(''),[endTarget,setEndTarget]=useState(null);
  const queries=clinic?{colleagues:'/rooms/colleagues'}:{rooms:'/rooms',shifts:'/shifts',...(viewer?{assignments:'/assignments'}:{}),...(head?{users:'/users'}:{})};
  const {data,loading,error,reload}=useLoad(queries);
  const rooms=data.rooms||[],shifts=data.shifts||[],staff=(data.users||[]).filter(u=>u.role!=='DIRECTOR'&&u.enabled);
  if(clinic)return <Page title="Đồng nghiệp">
    <ErrorText error={error}/>{loading?<Spinner/>:(data.colleagues||[]).length===0?
      <Panel title="Đồng nghiệp"><div className="empty">Chưa có phân công phòng hiện tại.</div></Panel>:
      (data.colleagues||[]).map((room,i)=><Panel key={i} title={`Phòng ${room.roomName}`}>
        <Table headers={['Họ và tên','Giới tính','Chức danh','Ca làm']} rows={(room.employees||[]).map(e=>[
          e.fullName,genderNames[e.gender]||'Chưa cập nhật',e.professionalTitle||'—',e.shiftName
        ])}/>
      </Panel>)}
  </Page>;
  const assignments=(data.assignments||[]).filter(a=>(!roomFilter||String(a.roomId)===roomFilter)&&(!shiftFilter||String(a.shiftId)===shiftFilter));
  return <Page title="Phòng & ca làm">
    <ErrorText error={error}/>{loading?<Spinner/>:<>
      <Panel title="Danh mục phòng"><Table headers={['Mã','Tên phòng','Khu vực','Trạng thái',...(head?['Thao tác']:[])]} rows={rooms.map(r=>[
        r.code,r.name,r.area||'—',<Pill tone={r.active?'blue':'danger'}>{r.active?'Đang hoạt động':'Đã khóa'}</Pill>,
        ...(head?[<div className="table-actions"><Action feedback blue onClick={async()=>{const name=prompt('Tên phòng',r.name);if(!name)return false;await api(`/rooms/${r.id}`,{method:'PATCH',body:{name}});reload()}}>Đổi tên</Action>
          <Action feedback danger={!r.active?false:true} success={!r.active} onClick={async()=>{if(!confirm(`${r.active?'Khóa':'Kích hoạt'} phòng ${r.name}?`))return false;
            await api(`/rooms/${r.id}`,{method:'PATCH',body:{active:!r.active}});reload()}}>{r.active?'Khóa phòng':'Kích hoạt'}</Action></div>]:[])
      ])}/></Panel>
      <Panel title="Ca làm việc"><Table headers={['Mã ca','Tên ca','Bắt đầu','Kết thúc']} rows={shifts.map(s=>[s.code,s.name,String(s.startsAt).slice(0,5),String(s.endsAt).slice(0,5)])}/></Panel>
      {viewer&&<Panel title="Phân công phòng và ca chính" actions={<div className="assignment-filters">
        <FilterSelect aria-label="Lọc phòng" value={roomFilter} onChange={e=>setRoomFilter(e.target.value)}><option value="">Tất cả phòng</option>{rooms.map(r=><option key={r.id} value={r.id}>{r.code} · {r.name}</option>)}</FilterSelect>
        <FilterSelect aria-label="Lọc ca" value={shiftFilter} onChange={e=>setShiftFilter(e.target.value)}><option value="">Tất cả ca</option>{shifts.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</FilterSelect>
        <button type="button" className="button-secondary" onClick={()=>{setRoomFilter('');setShiftFilter('')}}>Xóa lọc</button>
      </div>}><Table headers={['Nhân viên','Phòng','Ca','Từ ngày','Đến ngày',...(head?['Thao tác']:[])]} rows={assignments.map(a=>[
        a.employeeName,a.roomName,a.shiftName,dateOnly(a.fromDate),dateOnly(a.toDate),
        ...(head?[<Action danger disabled={Boolean(a.toDate&&a.toDate<localDate())} onClick={()=>setEndTarget(a)}>Kết thúc</Action>]:[])
      ])} empty="Không có nhân viên theo phòng/ca đã chọn."/></Panel>}
      {head&&<div className="two-panel">
        <Panel title="Thêm phòng"><Form button="Tạo phòng" onSubmit={async f=>{await api('/rooms',{method:'POST',body:valueOf(f)});reload()}}>
          <TextInput label="Mã phòng" name="code" required/><TextInput label="Tên phòng" name="name" required/>
          <label className="field"><span>Khu vực / chức năng</span><input name="area" list="room-area-suggestions" placeholder="Chọn hoặc nhập khu vực mới"/>
            <datalist id="room-area-suggestions">{AREAS.map(area=><option key={area} value={area}/>)}</datalist></label>
        </Form></Panel>
        <Panel title="Thêm ca"><Form button="Tạo ca" onSubmit={async f=>{const b=valueOf(f);await api('/shifts',{method:'POST',body:b});reload()}}>
          <TextInput label="Mã ca" name="code" required/><TextInput label="Tên ca" name="name" required/>
          <TextInput label="Từ giờ" name="startsAt" type="time" required/><TextInput label="Đến giờ" name="endsAt" type="time" required/>
        </Form></Panel>
        <Panel title="Phân công chính thức"><Form button="Tạo phân công" onSubmit={async f=>{const b=valueOf(f);
          await api('/assignments',{method:'POST',body:{employeeId:numeric(b.employeeId),roomId:numeric(b.roomId),shiftId:numeric(b.shiftId),fromDate:b.fromDate,toDate:b.toDate||null}});reload()}}>
          <SelectInput label="Nhân viên" name="employeeId" options={options(staff,'fullName')} required/>
          <SelectInput label="Phòng" name="roomId" options={options(rooms.filter(r=>r.active))} required/>
          <SelectInput label="Ca" name="shiftId" options={options(shifts)} required/>
          <TextInput label="Ngày bắt đầu" type="date" name="fromDate" defaultValue={localDate()} required/>
          <TextInput label="Ngày kết thúc (có thể để trống)" type="date" name="toDate"/>
        </Form></Panel>
      </div>}
    </>}
    {endTarget&&<EndAssignmentDialog assignment={endTarget} onClose={()=>setEndTarget(null)} reload={reload}/>}
  </Page>;
}
