import React from 'react';
import {api,date,localDate,valueOf,numeric} from '../api';
import {Action,ErrorText,Form,Page,Panel,SelectInput,Spinner,State,Table,TextArea,TextInput,options,useLoad} from '../components/UI';
export default function TemporaryPage({user}){
  const staff=user.role==='CLINIC_STAFF',head=user.role==='VTTB_HEAD';
  const {data,error,loading,reload}=useLoad({requests:'/temporary-grant-requests',...(staff?{rooms:'/rooms/directory',shifts:'/shifts'}:{}),...(!staff?{grants:'/temporary-grants'}:{})});
  return <Page title="Hỗ trợ phòng tạm thời" description="Nhân viên đăng ký hỗ trợ phòng/ca; Trưởng phòng cấp quyền đúng người, phòng, ca và thời gian. Quyền tự hết hạn.">
    <ErrorText error={error}/>{loading?<Spinner/>:<>
      <Panel title="Yêu cầu hỗ trợ"><Table headers={['Mã','Nhân viên','Phòng','Ca','Từ','Đến','Lý do','Trạng thái','Xét duyệt']} rows={(data.requests||[]).map(r=>[
        `#${r.id}`,r.employee,r.room,r.shift,date(r.startsAt),date(r.endsAt),r.reason,<State value={r.status}/>,
        head&&r.status==='PENDING'?<><Action feedback success onClick={async()=>{await api(`/temporary-grant-requests/${r.id}/decision`,{method:'POST',body:{approve:true}});reload()}}>Duyệt</Action><span className="action-spacer"/>
          <Action feedback danger onClick={async()=>{await api(`/temporary-grant-requests/${r.id}/decision`,{method:'POST',body:{approve:false}});reload()}}>Từ chối</Action></>:'—'
      ])}/></Panel>
      {!staff&&<Panel title="Quyền hỗ trợ đã cấp"><Table headers={['Nhân viên','Phòng','Ca','Có hiệu lực từ','Đến lúc','Người cấp']} rows={(data.grants||[]).map(g=>[
        g.employee,g.room,g.shift,date(g.startsAt),date(g.endsAt),g.grantedBy
      ])}/></Panel>}
      {staff&&<Panel title="Đăng ký hỗ trợ phòng khác">
        <Form button="Gửi đăng ký" onSubmit={async f=>{const b=valueOf(f);
          await api('/temporary-grant-requests',{method:'POST',body:{roomId:numeric(b.roomId),shiftId:numeric(b.shiftId),startDate:b.startDate,endDate:b.endDate,reason:b.reason}});reload()}}>
          <SelectInput label="Phòng cần hỗ trợ" name="roomId" required options={options(data.rooms||[])}/>
          <SelectInput label="Ca cần hỗ trợ" name="shiftId" required options={options(data.shifts||[])}/>
          <TextInput label="Ngày bắt đầu" type="date" name="startDate" defaultValue={localDate()} required/>
          <TextInput label="Ngày kết thúc" type="date" name="endDate" defaultValue={localDate()} required/>
          <TextArea label="Lý do" name="reason" required/>
        </Form></Panel>}
    </>}
  </Page>;
}
