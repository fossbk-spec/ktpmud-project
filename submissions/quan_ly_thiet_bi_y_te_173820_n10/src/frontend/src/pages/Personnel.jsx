import React from 'react';
import FilterSelect from '../components/FilterSelect'; // TH-FILTER-LUCIAN-413-20261128
import { api, date, numeric, roleNames, genderNames, genderOptions, valueOf } from '../api';
import {Action,ErrorText,Form,Page,Panel,SelectInput,Spinner,State,Table,TextArea,TextInput,options,useLoad} from '../components/UI';
export default function PersonnelPage({user}){
  const head=user.role==='VTTB_HEAD',director=user.role==='DIRECTOR';
  const {data,loading,error,reload}=useLoad({requests:'/personnel/requests',...(head?{users:'/users'}:{})});
  const [kind,setKind]=React.useState('HIRE');
  const [genderFilter,setGenderFilter]=React.useState('');
  const [roleFilter,setRoleFilter]=React.useState('');
  const [statusFilter,setStatusFilter]=React.useState('');
  const personnel=data.requests||[];
  const filteredPersonnel=personnel.filter(r=>(!genderFilter||(r.proposedGender||'UNDISCLOSED')===genderFilter)
    &&(!roleFilter||r.proposedRole===roleFilter)&&(!statusFilter||r.status===statusFilter));
  const availableRoles=Object.entries(roleNames).filter(([value])=>personnel.some(r=>r.proposedRole===value));
  const hasFilter=Boolean(genderFilter||roleFilter||statusFilter);
  return <Page title="Phê duyệt nhân sự" description="Giám đốc phê duyệt tuyển dụng và nghỉ việc; Trưởng phòng thực hiện tạo/khóa tài khoản sau khi được duyệt.">
    <ErrorText error={error}/>{loading?<Spinner/>:<><Panel title="Yêu cầu nhân sự">
      <div className="personnel-filter-bar" role="group" aria-label="Bộ lọc phê duyệt nhân sự">
        <div className="personnel-filter-field"><span>Giới tính</span>
          <FilterSelect aria-label="Lọc giới tính yêu cầu nhân sự" value={genderFilter} onChange={e=>setGenderFilter(e.target.value)}>
            <option value="">Tất cả giới tính</option>
            {genderOptions.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
          </FilterSelect></div>
        <div className="personnel-filter-field"><span>Vai trò</span>
          <FilterSelect aria-label="Lọc vai trò yêu cầu nhân sự" value={roleFilter} onChange={e=>setRoleFilter(e.target.value)}>
            <option value="">Tất cả vai trò</option>
            {availableRoles.map(([value,label])=><option key={value} value={value}>{label}</option>)}
          </FilterSelect></div>
        <div className="personnel-filter-field"><span>Trạng thái</span>
          <FilterSelect aria-label="Lọc trạng thái yêu cầu nhân sự" value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}>
            <option value="">Tất cả trạng thái</option>
            <option value="PENDING">Chờ duyệt</option>
            <option value="APPROVED">Đã duyệt</option>
            <option value="REJECTED">Đã từ chối</option>
          </FilterSelect></div>
        <button type="button" className="personnel-filter-clear" disabled={!hasFilter}
          onClick={()=>{setGenderFilter('');setRoleFilter('');setStatusFilter('')}}>Xóa lọc</button>
      </div>
      <p className="personnel-filter-summary" aria-live="polite">Hiển thị {filteredPersonnel.length}/{personnel.length} yêu cầu</p>
      <Table headers={['Mã','Nghiệp vụ','Nhân viên','Giới tính','Vai trò','Người yêu cầu','Thời gian','Trạng thái','Xử lý']} empty="Không có yêu cầu nhân sự phù hợp với bộ lọc." rows={filteredPersonnel.map(r=>[
      `#${r.id}`,r.kind==='HIRE'?'Tuyển dụng':'Nghỉ việc',`${r.employeeCode} · ${r.proposedName||''}`,genderNames[r.proposedGender]||'—',roleNames[r.proposedRole]||'—',r.requestedBy,date(r.requestedAt),<State value={r.status}/>,
      director&&r.status==='PENDING'?<><Action feedback success onClick={async()=>{await api(`/personnel/requests/${r.id}/decision`,{method:'POST',body:{approve:true,note:''}});reload()}}>Duyệt</Action>{' '}<Action feedback danger onClick={async()=>{const note=prompt('Lý do từ chối','');if(note===null)return false;await api(`/personnel/requests/${r.id}/decision`,{method:'POST',body:{approve:false,note}});reload()}}>Từ chối</Action></>:'—'
    ])}/></Panel>
    {head&&<Panel title="Gửi yêu cầu nhân sự"><div className="seg-links"><button type="button" className={kind==='HIRE'?'active':''} onClick={()=>setKind('HIRE')}>Tuyển dụng</button><button type="button" className={kind==='EXIT'?'active':''} onClick={()=>setKind('EXIT')}>Nghỉ việc</button></div>
      <Form button="Gửi yêu cầu" onSubmit={async f=>{const b=valueOf(f);
        await api('/personnel/requests',{method:'POST',body:{kind,...b,targetUserId:numeric(b.targetUserId),proposedRole:b.proposedRole||null}});reload()}}>
        {kind==='HIRE'?<><TextInput name="employeeCode" label="Mã nhân viên dự kiến" required/><TextInput label="Họ và tên" name="proposedName" required/>
          <TextInput name="title" label="Chức danh"/><SelectInput label="Giới tính" name="proposedGender" options={genderOptions} required/><SelectInput label="Vai trò" name="proposedRole" required options={['VTTB_STAFF','TECHNICIAN','CLINIC_STAFF'].map(x=>({value:x,label:roleNames[x]}))}/></>:
          <><SelectInput label="Nhân viên cần khóa" name="targetUserId" required options={options((data.users||[]).filter(u=>u.enabled&&!['DIRECTOR','ACCOUNTANT','VTTB_HEAD'].includes(u.role)),'fullName')}/>
          <TextInput label="Mã nhân viên (để đối chiếu)" name="employeeCode" required/></>}
        <TextArea label="Lý do" name="reason" required/>
      </Form>
      
    </Panel>}
    </>}
  </Page>;
}
