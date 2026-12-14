import React, {useState} from 'react';
import {api,date,dateOnly,localDate,download} from '../api';
import {Action,ErrorText,Page,Panel,Spinner,Table} from '../components/UI';
import DatePicker from '../components/DatePicker';
const groups=[
  {key:'devices',label:'Thiết bị theo phòng, trạng thái và kế hoạch',roles:['DIRECTOR','ACCOUNTANT','VTTB_HEAD','VTTB_STAFF','TECHNICIAN']},
  {key:'deviceEvents',label:'Lịch sử điều chuyển, sửa chữa và bảo dưỡng thiết bị',roles:['DIRECTOR','VTTB_HEAD','VTTB_STAFF']},
  {key:'rooms',label:'Danh mục phòng',roles:['DIRECTOR','ACCOUNTANT','VTTB_HEAD','VTTB_STAFF']},
  {key:'receiving',label:'Chứng từ đã đối chiếu',roles:['DIRECTOR','ACCOUNTANT','VTTB_HEAD','VTTB_STAFF']},
  {key:'users',label:'Danh sách nhân viên theo quyền',roles:['DIRECTOR','VTTB_HEAD','VTTB_STAFF']},
  {key:'stocks',label:'Tồn vật tư theo lô / vị trí',roles:['DIRECTOR','VTTB_HEAD','VTTB_STAFF']},
  {key:'movements',label:'Lịch sử nhập, cấp, dùng và điều chuyển vật tư',roles:['DIRECTOR','VTTB_HEAD','VTTB_STAFF']},
  {key:'usage',label:'Vật tư sử dụng theo ngày / ca / lô',roles:['DIRECTOR','VTTB_HEAD','VTTB_STAFF']},
  {key:'requests',label:'Yêu cầu cấp vật tư',roles:['DIRECTOR','VTTB_HEAD','VTTB_STAFF']},
  {key:'repairs',label:'Sửa chữa và báo hỏng',roles:['DIRECTOR','VTTB_HEAD','VTTB_STAFF']},
  {key:'service',label:'Bảo dưỡng / kiểm định',roles:['DIRECTOR','VTTB_HEAD','VTTB_STAFF','TECHNICIAN']},
  {key:'audit',label:'Nhật ký thao tác',roles:['DIRECTOR','VTTB_HEAD','VTTB_STAFF']},
];
export default function ReportsPage({user}){
  const allowAudit=['DIRECTOR','VTTB_HEAD','VTTB_STAFF'].includes(user.role);
  const [selectedDate,setSelectedDate]=useState(()=>localDate());
  const [page,setPage]=useState(0);
  const [refresh,setRefresh]=useState(0);
  const [audit,setAudit]=useState({items:[],page:0,totalElements:0,totalPages:0});
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(allowAudit);
  React.useEffect(()=>{
    if(!allowAudit)return;
    let alive=true;
    setLoading(true);setError('');
    api(`/reports/audit?date=${encodeURIComponent(selectedDate)}&page=${page}`).then(data=>{
      if(alive)setAudit(data);
    }).catch(e=>{if(alive){setError(e.message);setAudit({items:[],page:0,totalElements:0,totalPages:0});}})
      .finally(()=>{if(alive)setLoading(false)});
    return ()=>{alive=false};
  },[allowAudit,selectedDate,page,refresh]);
  const chooseDate=e=>{setSelectedDate(e.target.value);setPage(0)};
  const refreshSelectedDate=()=>setRefresh(v=>v+1);
  return <Page title="Báo cáo & nhật ký">
    <Panel title="Tải báo cáo Excel"><div className="export-list">{groups.filter(g=>g.roles.includes(user.role)).map(g=><div key={g.key}><span>{g.label}</span>
      <Action onClick={()=>download(`/reports/export?type=${g.key}`,`bao-cao-${g.key}.xlsx`)}>Tải .xlsx</Action></div>)}</div></Panel>
    {allowAudit&&<Panel title="Nhật ký hoạt động" actions={<div className="audit-controls">
        <label className="audit-date-field" htmlFor="audit-date">Ngày
          <DatePicker id="audit-date" value={selectedDate} onChange={chooseDate} aria-label="Chọn ngày xem nhật ký"/>
        </label>
        <button type="button" className="button-secondary" onClick={refreshSelectedDate} disabled={loading}>Làm mới</button>
      </div>}>
      <ErrorText error={error}/>
      <div className="subtle" role="status">Nhật ký ngày {dateOnly(selectedDate)}</div>
      {loading?<Spinner/>:!error&&<Table empty="Không có hoạt động trong ngày này"
        headers={['Thời gian','Tài khoản','Hành động','Đối tượng','Mã','Chi tiết']}
        rows={(audit.items||[]).map(a=>[date(a.time),a.actor,a.action,a.entity,a.entityId,a.detail])}/> }
      {!loading&&!error&&audit.totalPages>1&&<div className="audit-pagination">
        <button className="button-secondary" type="button" disabled={page===0} onClick={()=>setPage(p=>Math.max(0,p-1))}>Trang trước</button>
        <span>Trang {page+1}/{audit.totalPages} · {audit.totalElements} hoạt động</span>
        <button className="button-secondary" type="button" disabled={page+1>=audit.totalPages} onClick={()=>setPage(p=>p+1)}>Trang sau</button>
      </div>}
    </Panel>}
  </Page>;
}
