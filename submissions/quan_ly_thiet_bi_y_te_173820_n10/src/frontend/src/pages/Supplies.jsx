import React,{useState} from 'react';
import FilterSelect from '../components/FilterSelect'; // TH-FILTER-LUCIAN-413-20261128
import {api,dateOnly,localDate,numeric,valueOf,number} from '../api';
import {ErrorText,Form,Page,Panel,SelectInput,Spinner,Table,TextInput,options,useLoad} from '../components/UI';
import DatePicker from '../components/DatePicker';
import {filterStockRows} from '../stockFilters';

function RoomSupplies(){
  const today=localDate(),[workDate,setWorkDate]=useState(today);
  const {data,error,loading}=useLoad({daily:`/supplies/room-daily?date=${encodeURIComponent(workDate)}`},[workDate]);
  const current=workDate===today;
  const rows=data.daily||[];
  return <Page title="Vật tư y tế">
    <Panel title="Vật tư tại phòng được phân công" actions={<div className="inventory-date"><label htmlFor="stock-workdate">Ngày xem</label>
      <DatePicker id="stock-workdate" aria-label="Chọn ngày xem vật tư" value={workDate} max={today} onChange={e=>setWorkDate(e.target.value||today)}/></div>}>
      <ErrorText error={error}/>{loading?<Spinner/>:<>
        {current?<Table headers={['Phòng','Mã vật tư','Tên vật tư','Mã lô','Ngày nhập lô','Nhận tại phòng gần nhất','Hiện có','Đơn vị']}
          rows={rows.filter(r=>r.closingQty>0||r.receivedQty>0||r.usedQty>0).map(r=>[
            r.roomName,r.itemCode,r.itemName,r.lotCode,dateOnly(r.lotReceivedDate),dateOnly(r.roomReceivedDate),<strong>{number(r.closingQty)}</strong>,r.unit
          ])} empty="Phòng của bạn chưa có vật tư trong ngày hôm nay."/>:
          <Table headers={['Phòng','Mã vật tư','Tên vật tư','Mã lô','Nhận gần nhất','Đầu ngày','Cấp thêm','Đã dùng','Điều chuyển ra','Tồn cuối','Đơn vị']}
            rows={rows.map(r=>[
              r.roomName,r.itemCode,r.itemName,r.lotCode,dateOnly(r.roomReceivedDate),number(r.openingQty),number(r.receivedQty),
              number(r.usedQty),number(r.transferredOutQty),<strong>{number(r.closingQty)}</strong>,r.unit
            ])} empty="Ngày này chưa có số liệu vật tư tại phòng được phân công."/>}
      </>}
    </Panel>
  </Page>;
}

export default function SuppliesPage({user}){
  const clinic=user.role==='CLINIC_STAFF';
  const editor=['VTTB_HEAD','VTTB_STAFF'].includes(user.role);
  // Use a separate component so staff never fetches stock or warehouse APIs.
  if(clinic)return <RoomSupplies/>;
  return <WarehouseSupplies editor={editor}/>;
}

function WarehouseSupplies({editor}){
  const [locationFilter,setLocationFilter]=useState('');
  const [itemFilter,setItemFilter]=useState('');
  const {data,error,loading,reload}=useLoad({items:'/supplies/items',lots:'/supplies/lots',stocks:'/supplies/stocks',rooms:'/rooms',...(editor?{receiving:'/receiving-checks'}:{})});
  const items=data.items||[],lots=data.lots||[],stocks=data.stocks||[],rooms=data.rooms||[];
  const visibleStocks=filterStockRows(stocks,{locationKey:locationFilter,itemId:itemFilter});
  const lotOptions=lots.map(l=>({value:l.id,label:`${l.itemName} · ${l.lotCode} (${dateOnly(l.expiryDate)})`}));
  return <Page title="Vật tư tiêu hao & tồn kho">
    <ErrorText error={error}/>{loading?<Spinner/>:<>
      <Panel title={`Tồn theo lô và vị trí (${stocks.length})`}>
        <div className="stock-filters">
          <label className="field" htmlFor="stock-position-filter">Lọc theo vị trí
            <FilterSelect id="stock-position-filter" value={locationFilter} onChange={e=>setLocationFilter(e.target.value)} aria-label="Lọc vị trí tồn kho">
              <option value="">Tất cả vị trí</option>
              <option value="WAREHOUSE">Kho chính</option>
              {rooms.map(r=><option key={r.id} value={`ROOM:${r.id}`}>{r.code} · {r.name}</option>)}
            </FilterSelect>
          </label>
          <label className="field" htmlFor="stock-item-filter">Lọc theo mặt hàng
            <FilterSelect id="stock-item-filter" value={itemFilter} onChange={e=>setItemFilter(e.target.value)} aria-label="Lọc mặt hàng tồn kho">
              <option value="">Tất cả mặt hàng</option>
              {items.map(i=><option key={i.id} value={String(i.id)}>{i.code} · {i.name}</option>)}
            </FilterSelect>
          </label>
        </div>
        <Table empty="Không có tồn kho phù hợp" headers={['Mặt hàng','Mã lô','Hạn dùng','Vị trí','Tồn','Đơn vị']} rows={visibleStocks.map(s=>[
        s.itemName,s.lotCode,dateOnly(s.expiryDate),s.locationKey==='WAREHOUSE'?'Kho chính':s.locationKey.startsWith('ROOM:')?(rooms.find(r=>String(r.id)===s.locationKey.slice(5))?.name||`Phòng #${s.locationKey.slice(5)}`):s.locationKey,
        <strong>{number(s.quantity)}</strong>,s.unit])}/></Panel>
      <div className="two-panel"><Panel title="Danh mục mặt hàng"><div className="scroll-four-rows"><Table headers={['Mã','Tên vật tư','Đơn vị']} rows={items.map(i=>[i.code,i.name,i.unit])}/></div></Panel>
      <Panel title="Danh mục lô"><div className="scroll-four-rows"><Table headers={['Vật tư','Mã lô','Ngày nhập','Hạn dùng']} rows={lots.map(l=>[l.itemName,l.lotCode,dateOnly(l.receivedDate),dateOnly(l.expiryDate)])}/></div></Panel></div>
      {editor&&<div className="two-panel">
        <Panel title="Thêm mặt hàng"><Form button="Lưu mặt hàng" onSubmit={async f=>{await api('/supplies/items',{method:'POST',body:valueOf(f)});reload()}}>
          <TextInput label="Mã vật tư" name="code" required/><TextInput label="Tên vật tư" name="name" required/><TextInput label="Đơn vị tính" name="unit" placeholder="Cái, hộp, cuộn..." required/>
        </Form></Panel>
        <Panel title="Thêm lô"><Form button="Lưu lô mới" onSubmit={async f=>{const b=valueOf(f);await api('/supplies/lots',{method:'POST',body:{...b,itemId:numeric(b.itemId),expiryDate:b.expiryDate||null}});reload()}}>
          <SelectInput label="Mặt hàng" name="itemId" required options={options(items)}/>
          <TextInput label="Mã lô" name="lotCode" required/>
          <TextInput label="Ngày nhập" name="receivedDate" type="date" defaultValue={localDate()} required/>
          <TextInput label="Hạn dùng" name="expiryDate" type="date"/>
        </Form></Panel>
        <Panel title="Nhập tồn / tiếp nhận theo chứng từ">
          <Form button="Ghi nhập vật tư" onSubmit={async f=>{const b=valueOf(f);await api('/supplies/stocks/receive',{method:'POST',body:{lotId:numeric(b.lotId),roomId:numeric(b.roomId),quantity:numeric(b.quantity),
            receivingCheckId:numeric(b.receivingCheckId),openingInventory:Boolean(b.openingInventory)}});reload()}}>
            <SelectInput label="Lô" name="lotId" options={lotOptions} required/>
            <SelectInput label="Nhập vào phòng (để trống = kho)" name="roomId" options={options(rooms.filter(r=>r.active))}/>
            <TextInput label="Số lượng" name="quantity" type="number" min={1} required/>
            <SelectInput label="Chứng từ" name="receivingCheckId" options={(data.receiving||[]).filter(c=>c.kind==='SUPPLY').map(c=>({value:c.id,label:`${c.referenceCode} · ${c.summary}`}))}/>
            <label className="field checkbox-field"><input type="checkbox" name="openingInventory"/> Nhập tồn ban đầu</label>
          </Form>
        </Panel>
      </div>}
    </>}
  </Page>;
}
