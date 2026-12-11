import React, {useEffect, useRef, useState} from 'react';
import FilterSelect from '../components/FilterSelect'; // TH-FILTER-LUCIAN-413-20261128
import { api, roleNames, genderNames, genderOptions, numeric, valueOf } from '../api';
import {Action,ErrorText,Form,Page,Panel,SaveButton,SelectInput,Spinner,Table,TextInput,useLoad} from '../components/UI';
import Avatar from '../components/Avatar';
import CccdReveal from '../components/CccdReveal';
import {filterEmployees} from '../employeeFilters';
import '../employees-filters.css'; // TH-EMPLOYEE-FILTERS-20261127
import {showMinimumBusy,SUCCESS_MS,timeNow} from '../components/saveTiming';
function ResetPasswordDialog({employee, onClose, reload}){
  const ref = useRef(null);
  useEffect(() => {
    const modal = ref.current;
    modal?.showModal();
    return () => { if (modal?.open) modal.close(); };
  }, []);
  return <dialog ref={ref} className="reset-dialog" onClose={onClose} aria-labelledby="reset-password-heading">
    <h2 id="reset-password-heading">Đặt lại mật khẩu nhân viên</h2>
    
    <Form button="Lưu mật khẩu mới" cancel={() => ref.current?.close()} onSubmit={async form => {
      const b = valueOf(form);
      await api(`/users/${employee.id}/reset-password`, {method:'POST', body:{initialPassword:b.initialPassword}});
      reload();
      ref.current?.close();
    }}>
      <TextInput label="Mật khẩu cấp lại (tối thiểu 4 ký tự)" name="initialPassword" type="password"
        minLength={4} maxLength={128} required autoComplete="new-password" autoFocus/>
    </Form>
  </dialog>;
}

function AvatarDialog({employee,onClose,reload,currentUserId}){
  const ref=useRef(null);const [error,setError]=useState('');const [busy,setBusy]=useState(false);const [saved,setSaved]=useState(false);
  const [file,setFile]=useState(null);
  useEffect(()=>{const dialog=ref.current;dialog?.showModal();return ()=>{if(dialog?.open)dialog.close()}},[]);
  async function upload(e){e.preventDefault();if(!file)return;
    if(!['image/png','image/jpeg'].includes(file.type)){setError('Chỉ chấp nhận ảnh PNG hoặc JPEG.');return}
    if(file.size>2*1024*1024){setError('Ảnh không được vượt quá 2 MB.');return}
    const formData=new FormData();formData.append('file',file);
    const started=timeNow();setError('');setBusy(true);
    try{await api(`/users/${employee.id}/avatar`,{method:'POST',formData});await showMinimumBusy(started);setSaved(true);reload();setTimeout(()=>{ref.current?.close();if(employee.id===currentUserId)window.location.reload()},SUCCESS_MS)}
    catch(err){setError(err.message)}finally{setBusy(false)}
  }
  return <dialog ref={ref} className="reset-dialog" onClose={onClose} aria-labelledby="avatar-dialog-heading">
    <h2 id="avatar-dialog-heading">Cập nhật ảnh đại diện</h2>
    <div className="avatar-dialog-user"><Avatar user={employee} size="lg"/><span>{employee.fullName}</span></div>
    
    <form onSubmit={upload} className="form">
      <label className="field">Ảnh mới<input type="file" accept="image/jpeg,image/png" required onChange={e=>setFile(e.target.files?.[0]||null)}/></label>
      <ErrorText error={error}/>
      <div className="form-buttons"><SaveButton type="submit" disabled={!file} phase={busy?'busy':saved?'ok':'idle'}>Lưu ảnh đại diện</SaveButton><button type="button" className="button-secondary" onClick={()=>ref.current?.close()}>Hủy</button></div>
    </form>
  </dialog>;
}

function GenderDialog({employee,onClose,reload}){
  const ref=useRef(null);
  useEffect(()=>{const d=ref.current;d?.showModal();return()=>{if(d?.open)d.close()}},[]);
  return <dialog ref={ref} className="reset-dialog" onClose={onClose} aria-labelledby="gender-dialog-title">
    <h2 id="gender-dialog-title">Cập nhật giới tính</h2>
    <p>{employee.fullName}</p>
    <Form button="Lưu giới tính" cancel={()=>ref.current?.close()} onSubmit={async f=>{
      const b=valueOf(f);
      await api(`/users/${employee.id}/gender`,{method:'POST',body:{gender:b.gender}});
      reload();ref.current?.close();
    }}>
      <SelectInput label="Giới tính" name="gender" required defaultValue={employee.gender||'UNDISCLOSED'} options={genderOptions}/>
    </Form>
  </dialog>;
}

function CccdDialog({employee,onClose,reload}){
  const ref=useRef(null);
  useEffect(()=>{const dialog=ref.current;dialog?.showModal();return()=>{if(dialog?.open)dialog.close()}},[]);
  return <dialog ref={ref} className="reset-dialog" onClose={onClose} aria-labelledby="cccd-dialog-title">
    <h2 id="cccd-dialog-title">Cập nhật CCCD nhân viên</h2>
    <p>{employee.fullName} · {employee.code}</p>
    <p className="cccd-masked-value">CCCD hiện tại: <strong>{employee.cccdMasked||'Chưa cập nhật'}</strong></p>
    <Form button="Lưu CCCD" cancel={()=>ref.current?.close()} onSubmit={async form=>{
      const b=valueOf(form);
      if(!b.cccd?.trim()){
        ref.current?.close();return;
      }
      if(!/^[0-9]{12}$/.test(b.cccd))throw new Error('CCCD phải gồm đúng 12 chữ số.');
      await api(`/users/${employee.id}/cccd`,{method:'POST',body:{cccd:b.cccd}});
      reload();ref.current?.close();
    }}>
      <TextInput label="CCCD mới (12 chữ số; bỏ trống để giữ nguyên)" name="cccd"
        inputMode="numeric" pattern="[0-9]{12}" maxLength={12} autoComplete="off"
        placeholder="Nhập CCCD mới"/>
    </Form>
  </dialog>;
}

function EmployeeProfileDialog({employee,onClose}){
  const ref=useRef(null);const [profile,setProfile]=useState(null);
  const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{
    const d=ref.current;d?.showModal();let active=true;
    api(`/users/${employee.id}/profile`).then(data=>{if(active)setProfile(data)})
      .catch(e=>{if(active)setError(e.message)}).finally(()=>{if(active)setLoading(false)});
    return()=>{active=false;if(d?.open)d.close()};
  },[employee.id]);
  return <dialog ref={ref} className="reset-dialog employee-profile-dialog" aria-labelledby="employee-profile-title" onClose={onClose}>
    <h2 id="employee-profile-title">Hồ sơ nhân viên</h2>
    {loading?<p>Đang tải…</p>:error?<ErrorText error={error}/>:profile&&<>
      <div className="avatar-dialog-user"><Avatar user={profile} size="lg"/>
        <strong>{profile.fullName}</strong></div>
      <dl className="profile-facts">
        <dt>Mã nhân viên</dt><dd>{profile.code}</dd>
        <dt>Họ tên</dt><dd>{profile.fullName}</dd>
        <dt>Chức vụ</dt><dd>{roleNames[profile.role]}</dd>
        <dt>Chức danh</dt><dd>{profile.professionalTitle||'—'}</dd>
        <dt>Số điện thoại</dt><dd>{profile.phoneNumber||'Chưa cập nhật'}</dd>
        <dt>Email</dt><dd>{profile.email||'Chưa cập nhật'}</dd>
        <dt>CCCD</dt><dd><CccdReveal masked={profile.cccdMasked} endpoint={`/users/${employee.id}/profile/cccd`}/></dd>
      </dl>
    </>}
    <div className="form-buttons"><button type="button" className="button-secondary" onClick={()=>ref.current?.close()}>Đóng</button></div>
  </dialog>;
}

function CreateEmployeeForm({head,approved,allowedRoles,reload}){
  const [approvalId,setApprovalId]=useState('');
  const selected=approved.find(p=>String(p.id)===approvalId);
  return <Form button="Tạo nhân viên" onSubmit={async form=>{
    const b=valueOf(form);
    await api('/users',{method:'POST',body:{...b,approvalId:numeric(b.approvalId),role:b.role}});
    setApprovalId('');reload();
  }}>
    {head&&<>
      <SelectInput label="Mã phê duyệt tuyển dụng" name="approvalId" required defaultValue=""
        options={approved.map(p=>({value:p.id,label:`#${p.id} · ${p.employeeCode} · ${p.proposedName}`}))}
        onChange={e=>setApprovalId(e.target.value)}/>
      
      <TextInput label="Mã nhân viên (đã duyệt)" name="code" value={selected?.employeeCode||''} readOnly required/>
      <TextInput label="Họ và tên (đã duyệt)" name="fullName" value={selected?.proposedName||''} readOnly required/>
      <TextInput label="Chức danh chuyên môn" name="professionalTitle" value={selected?.title||''} readOnly/>
      <label className="field">Vai trò (đã duyệt)<input value={roleNames[selected?.proposedRole]||''} readOnly required/><input type="hidden" name="role" value={selected?.proposedRole||''}/></label>
      {selected?.proposedGender?<><label className="field">Giới tính (đã duyệt)<input value={genderNames[selected.proposedGender]} readOnly/><input type="hidden" name="gender" value={selected.proposedGender}/></label></>:<SelectInput label="Giới tính" name="gender" options={genderOptions} required/>}
    </>}
    {!head&&<>
      <TextInput label="Mã nhân viên (không cấp lại)" name="code" required/>
      <TextInput label="Họ và tên" name="fullName" required/>
      <TextInput label="Chức danh chuyên môn" name="professionalTitle" placeholder="VD: BSCKI, Điều dưỡng"/>
      <SelectInput label="Vai trò" name="role" options={allowedRoles.map(x=>({value:x,label:roleNames[x]}))} required/>
      <SelectInput label="Giới tính" name="gender" options={genderOptions} required/>
    </>}
    <TextInput label="CCCD (không bắt buộc)" name="cccd" autoComplete="off"/>
    <TextInput label="Mật khẩu cấp ban đầu (tối thiểu 4 ký tự)" name="initialPassword" type="password" minLength={4} maxLength={128} required autoComplete="new-password"/>
  </Form>;
}

export default function EmployeesPage({user}){
  const [resetTarget, setResetTarget] = useState(null);
  const [avatarTarget,setAvatarTarget]=useState(null);
  const [genderTarget,setGenderTarget]=useState(null);
  const [cccdTarget,setCccdTarget]=useState(null);
  const [profileTarget,setProfileTarget]=useState(null);
  const [genderFilter,setGenderFilter]=useState('');
  const [roleFilter,setRoleFilter]=useState('');
  const [statusFilter,setStatusFilter]=useState('');
  const {data,loading,error,reload}=useLoad({users:'/users',personnel:'/personnel/requests'});
  const head=user.role==='VTTB_HEAD';const director=user.role==='DIRECTOR';
  const allowedRoles=director?['ACCOUNTANT','VTTB_HEAD']:['VTTB_STAFF','TECHNICIAN','CLINIC_STAFF'];
  const approved=(data.personnel||[]).filter(p=>p.kind==='HIRE'&&p.status==='APPROVED'&&!p.consumed);
  const allUsers=data.users||[];
  const filteredUsers=filterEmployees(allUsers,{gender:genderFilter,role:roleFilter,status:statusFilter});
  const roleFilterOptions=Object.entries(roleNames).filter(([value])=>allUsers.some(u=>u.role===value));
  const hasEmployeeFilter=Boolean(genderFilter||roleFilter||statusFilter);
  return <Page title="Nhân viên & tài khoản" description="Đăng nhập bằng mã nhân viên duy nhất. Tài khoản khóa không bị xóa, bảo toàn lịch sử.">
    <ErrorText error={error}/>{loading?<Spinner/>:<>  <Panel title="Danh sách nhân viên">
      <div className="employee-filter-bar" role="group" aria-label="Bộ lọc danh sách nhân viên">
        <label className="employee-filter-field"><span>Giới tính</span>
          <FilterSelect value={genderFilter} onChange={e=>setGenderFilter(e.target.value)} aria-label="Lọc giới tính nhân viên">
            <option value="">Tất cả giới tính</option>
            {genderOptions.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
          </FilterSelect>
        </label>
        <label className="employee-filter-field"><span>Vai trò</span>
          <FilterSelect value={roleFilter} onChange={e=>setRoleFilter(e.target.value)} aria-label="Lọc vai trò nhân viên">
            <option value="">Tất cả vai trò</option>
            {roleFilterOptions.map(([value,label])=><option key={value} value={value}>{label}</option>)}
          </FilterSelect>
        </label>
        <label className="employee-filter-field"><span>Trạng thái</span>
          <FilterSelect value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} aria-label="Lọc trạng thái nhân viên">
            <option value="">Tất cả trạng thái</option>
            <option value="active">Hoạt động</option>
            <option value="locked">Đã khóa</option>
          </FilterSelect>
        </label>
        <button type="button" className="employee-filter-clear" disabled={!hasEmployeeFilter}
          onClick={()=>{setGenderFilter('');setRoleFilter('');setStatusFilter('')}}>
          Xóa bộ lọc
        </button>
      </div>
      <p className="employee-filter-summary" aria-live="polite">Hiển thị {filteredUsers.length}/{allUsers.length} nhân viên</p>
      <Table headers={['Mã','Họ và tên','Chức danh','Giới tính','Vai trò','Trạng thái',...((director||head)?['CCCD']:[]),'Thao tác']}
    empty={allUsers.length?'Không có nhân viên phù hợp với bộ lọc.':'Chưa có dữ liệu.'} rows={filteredUsers.map(u=>[u.code,<div className="employee-name"><Avatar user={u} size="sm"/>{u.fullName}</div>,u.professionalTitle||'—',genderNames[u.gender]||'Chưa cập nhật',roleNames[u.role],<span className={u.enabled?'pill pill-success':'pill pill-danger'}>{u.enabled?'Hoạt động':'Đã khóa'}</span>,...((director||head)?[u.cccdMasked||'—']:[]),
      <div className="table-actions">
          {(director||head)&&<Action blue onClick={()=>setProfileTarget(u)}>Xem hồ sơ</Action>}
          {u.enabled&&((director&&['DIRECTOR','ACCOUNTANT','VTTB_HEAD'].includes(u.role))||(head&&['VTTB_HEAD','VTTB_STAFF','TECHNICIAN','CLINIC_STAFF'].includes(u.role)))&&<Action highlight onClick={()=>setAvatarTarget(u)}>Ảnh đại diện</Action>}
          {u.enabled&&((director&&['DIRECTOR','ACCOUNTANT','VTTB_HEAD'].includes(u.role))||(head&&['VTTB_HEAD','VTTB_STAFF','TECHNICIAN','CLINIC_STAFF'].includes(u.role)))&&<Action blue onClick={()=>setGenderTarget(u)}>Giới tính</Action>}
          {head&&<Action blue onClick={()=>setCccdTarget(u)}>Cập nhật CCCD</Action>}
          {u.enabled&&u.role!==user.role&&((director&&['ACCOUNTANT','VTTB_HEAD'].includes(u.role))||(head&&['VTTB_STAFF','TECHNICIAN','CLINIC_STAFF'].includes(u.role)))&&<Action onClick={()=>setResetTarget(u)}>Đặt lại mật khẩu</Action>}
          {u.enabled&&u.id!==user.id&&((director&&['ACCOUNTANT','VTTB_HEAD'].includes(u.role))||(head&&['VTTB_STAFF','TECHNICIAN','CLINIC_STAFF'].includes(u.role)))&&<Action feedback danger onClick={async()=>{if(!confirm(`Khóa tài khoản ${u.code}? Không thể hoàn tác.`))return false;
            if(head){const id=prompt('Nhập mã phê duyệt nghỉ việc (đã được Giám đốc duyệt)');if(!id)return false;await api(`/users/${u.id}/lock?approvalId=${Number(id)}`,{method:'POST'})}
            else await api(`/users/${u.id}/lock`,{method:'POST'});reload()}}>Khóa</Action>}
        </div>
    ])}/>
        {head&&(data.users||[]).filter(u=>u.role==='TECHNICIAN').map(u=><div className="user-inline" key={u.id}><span>{u.code} · {u.fullName} · {u.canExportAssigned?'Được xuất dữ liệu được giao':'Không được xuất'}</span>
      <Action feedback onClick={async()=>{await api(`/users/${u.id}/export-permission`,{method:'POST',body:{enabled:!u.canExportAssigned}});reload()}}>{u.canExportAssigned?'Thu hồi':'Cấp quyền xuất'}</Action></div>)}
    </Panel>
    <Panel title="Tạo tài khoản mới">
      <CreateEmployeeForm head={head} approved={approved} allowedRoles={allowedRoles} reload={reload}/>
    </Panel></>}
    {resetTarget && <ResetPasswordDialog employee={resetTarget} onClose={() => setResetTarget(null)} reload={reload}/>}
    {avatarTarget && <AvatarDialog employee={avatarTarget} onClose={()=>setAvatarTarget(null)} reload={reload} currentUserId={user.id}/>}
    {genderTarget && <GenderDialog employee={genderTarget} onClose={()=>setGenderTarget(null)} reload={reload}/>}
    {cccdTarget && <CccdDialog employee={cccdTarget} onClose={()=>setCccdTarget(null)} reload={reload}/>}
    {profileTarget && <EmployeeProfileDialog employee={profileTarget} onClose={()=>setProfileTarget(null)}/>}
  </Page>;
}
