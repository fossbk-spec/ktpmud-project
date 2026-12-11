import React,{useState} from 'react';
import FilterSelect from '../components/FilterSelect'; // TH-FILTER-LUCIAN-413-20261128
import {api,date,dateOnly,localDate,number,numeric,valueOf} from '../api';
import {Action,ErrorText,Form,Page,Panel,SelectInput,Spinner,State,Table,TextArea,TextInput,options,useLoad} from '../components/UI';
import DatePicker from '../components/DatePicker';
import {filterUsageHistory} from '../usageHistoryFilters';

export default function UsagePage({user}){
  const staff=user.role==='CLINIC_STAFF',head=user.role==='VTTB_HEAD',warehouseStaff=user.role==='VTTB_STAFF';
  const [filters,setFilters]=useState({workDate:'',roomId:'',shiftId:'',itemId:'',lotId:''});
  const {data,error,loading,reload}=useLoad({rooms:'/rooms',shifts:'/shifts',lots:'/supplies/lots',...(warehouseStaff?{items:'/supplies/items'}:{}),...((staff||warehouseStaff)?{usage:'/usage'}:{}),...((staff||head||user.role==='DIRECTOR')?{corrections:'/usage/corrections'}:{})});
  const rooms=data.rooms||[],shifts=data.shifts||[],lots=data.lots||[],corrections=data.corrections||[];
  const closedUsage=(data.usage||[]).filter(u=>!u.editable);
  const visibleHistory=warehouseStaff?filterUsageHistory(data.usage,filters,lots):[];
  const setFilter=(key,value)=>setFilters(previous=>({...previous,[key]:value}));
  const warehouseLots=filters.itemId?lots.filter(l=>String(l.itemId)===filters.itemId):lots;
  return <Page title="Vật tư tiêu hao">
    <ErrorText error={error}/>{loading?<Spinner/>:<>
      {warehouseStaff&&<Panel title="Lịch sử sử dụng vật tư toàn phòng khám (chỉ xem)">
        <div className="usage-history-filters" aria-label="Bộ lọc lịch sử sử dụng vật tư">
          <label className="field">Ngày
            <DatePicker aria-label="Lọc theo ngày" value={filters.workDate} onChange={e=>setFilter('workDate',e.target.value)}/>
          </label>
          <label className="field">Phòng
            <FilterSelect value={filters.roomId} onChange={e=>setFilter('roomId',e.target.value)} aria-label="Lọc phòng sử dụng vật tư">
              <option value="">Tất cả phòng</option>
              {rooms.map(r=><option key={r.id} value={String(r.id)}>{r.code} · {r.name}</option>)}
            </FilterSelect>
          </label>
          <label className="field">Ca
            <FilterSelect value={filters.shiftId} onChange={e=>setFilter('shiftId',e.target.value)} aria-label="Lọc ca sử dụng vật tư">
              <option value="">Tất cả ca</option>
              {shifts.map(s=><option key={s.id} value={String(s.id)}>{s.code} · {s.name}</option>)}
            </FilterSelect>
          </label>
          <label className="field">Mặt hàng
            <FilterSelect value={filters.itemId} onChange={e=>setFilters(previous=>({...previous,itemId:e.target.value,lotId:''}))} aria-label="Lọc mặt hàng vật tư">
              <option value="">Tất cả mặt hàng</option>
              {(data.items||[]).map(i=><option key={i.id} value={String(i.id)}>{i.code} · {i.name}</option>)}
            </FilterSelect>
          </label>
          <label className="field">Lô
            <FilterSelect value={filters.lotId} onChange={e=>setFilter('lotId',e.target.value)} aria-label="Lọc lô vật tư">
              <option value="">Tất cả lô</option>
              {warehouseLots.map(l=><option key={l.id} value={String(l.id)}>{l.itemName} · {l.lotCode}</option>)}
            </FilterSelect>
          </label>
        </div>
        <Table empty="Không có lịch sử sử dụng phù hợp" headers={['Ngày','Phòng','Ca','Mặt hàng','Mã lô','Đã dùng','Tồn thực tế cuối ca','Tồn dự kiến','Chênh lệch','Người ghi','Thời điểm ghi']}
          rows={visibleHistory.map(u=>[
            dateOnly(u.workDate),u.roomName,u.shiftName,u.itemName,u.lotCode,number(u.quantity),
            u.countedRemaining==null?'—':number(u.countedRemaining),
            u.expectedRemaining==null?'—':number(u.expectedRemaining),
            u.variance==null?'—':number(u.variance),u.updatedBy,date(u.updatedAt)
          ])}/>
      </Panel>}
      {staff&&<Panel title="Ghi hoặc chỉnh mức sử dụng trong ca">
        <Form button="Lưu mức sử dụng" onSubmit={async f=>{const b=valueOf(f);
          await api('/usage',{method:'POST',body:{roomId:numeric(b.roomId),shiftId:numeric(b.shiftId),workDate:b.workDate,lotId:numeric(b.lotId),quantity:numeric(b.quantity),countedRemaining:numeric(b.countedRemaining)}});reload()}}>
          <SelectInput label="Phòng thực tế" name="roomId" options={options(rooms)} required/>
          <SelectInput label="Ca thực tế" name="shiftId" options={options(shifts)} required/>
          <TextInput label="Ngày làm việc" name="workDate" type="date" defaultValue={localDate()} required/>
          <SelectInput label="Lô vật tư đã dùng" name="lotId" options={lots.map(l=>({value:l.id,label:`${l.itemName} · ${l.lotCode}`}))} required/>
          <TextInput label="Tổng số lượng đã dùng trong ca" name="quantity" type="number" min={0} required/>
          <TextInput label="Tồn thực tế cuối ca (để trống nếu chưa kiểm kê)" name="countedRemaining" type="number" min={0}/>
        </Form></Panel>}
      {staff&&<Panel title="Xin sửa số liệu ca đã khóa">
        <Form button="Gửi yêu cầu chỉnh sửa" onSubmit={async f=>{const b=valueOf(f);
          await api('/usage/corrections',{method:'POST',body:{usageId:numeric(b.usageId),proposedQty:numeric(b.proposedQty),reason:b.reason}});reload()}}>
          <SelectInput label="Bản ghi cần điều chỉnh" name="usageId" required options={closedUsage.map(u=>({value:u.id,label:`${dateOnly(u.workDate)} · ${u.roomName} · ${u.shiftName} · ${u.itemName} / ${u.lotCode} (đã dùng ${u.quantity})`}))}/>
          <TextInput label="Số lượng đã dùng mới" name="proposedQty" type="number" min={0} required/>
          <TextArea label="Lý do điều chỉnh" name="reason" required/>
        </Form>
      </Panel>}
      {(head||staff||user.role==='DIRECTOR')&&<Panel title="Yêu cầu sửa số liệu sau khóa ca"><Table headers={['Mã','Ngày / phòng','Lô','Từ số','Sang số','Lý do','Trạng thái','Quyết định']}
        rows={corrections.map(c=>[`#${c.id}`,`${dateOnly(c.workDate)} · ${c.roomName}`,c.lotCode,c.previousQty,c.proposedQty,c.reason,<State value={c.status}/>,
          head&&c.status==='PENDING'?<div className="table-actions"><Action feedback success onClick={async()=>{await api(`/usage/corrections/${c.id}/decision`,{method:'POST',body:{approve:true}});reload()}}>Duyệt</Action>
            <Action feedback danger onClick={async()=>{await api(`/usage/corrections/${c.id}/decision`,{method:'POST',body:{approve:false}});reload()}}>Từ chối</Action></div>:'—'
        ])}/></Panel>}
    </>}
  </Page>;
}
