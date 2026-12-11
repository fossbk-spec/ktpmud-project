import React, {useEffect,useState} from 'react';
import {api, download, date, dateOnly, fmt, localDate, numeric, status, valueOf} from '../api';
import {Action,ErrorText,Form,Page,Panel,SaveButton,SelectInput,Spinner,State,Table,TextArea,TextInput,options,useLoad} from '../components/UI';
import {destinationRooms,locationId,requireChangedLocation,sameLocation} from '../deviceTransfer';
import {showMinimumBusy,SUCCESS_MS,timeNow} from '../components/saveTiming';
import SearchableNativeSelect from '../components/SearchableNativeSelect'; // TH-UPGRADE-DEVICE-SEARCH-20261129
function Details({device,canEdit,canEditMetadata,canUpload,rooms,repairOptions,taskOptions,reloadParent}){
  const {data,loading,error,reload}=useLoad({history:`/devices/${device.id}/history`,attachments:`/devices/${device.id}/attachments`},[device.id]);
  const [destination,setDestination]=useState('');
  const [editingInfo,setEditingInfo]=useState(false);
  const [uploadPhase,setUploadPhase]=useState('idle');
  const [uploadError,setUploadError]=useState('');
  const currentRoomId=locationId(device.roomId);
  // When the selected device changes, never preserve an invalid destination.
  useEffect(()=>{
    setDestination(previous=>sameLocation(currentRoomId,previous)?'':previous);
  },[device.id,device.roomId]);
  const availableRooms=destinationRooms(rooms,currentRoomId);
  return <section className="device-detail"><h3>{device.code} · {device.name}</h3><div className="details-grid">
    <span>Hãng / Model</span><strong>{fmt(device.maker)} / {fmt(device.model)}</strong><span>Serial</span><strong>{fmt(device.serialNumber)}</strong>
    <span>Vị trí</span><strong>{device.roomName}</strong><span>Ngày nhập</span><strong>{dateOnly(device.receivedDate)}</strong>
    <span>Ngày sử dụng</span><strong>{dateOnly(device.commissionedDate)}</strong><span>Bảo hành</span><strong>{dateOnly(device.warrantyUntil)}</strong>
    <span>Bảo dưỡng kế tiếp</span><strong>{dateOnly(device.nextMaintenanceDate)}</strong><span>Kiểm định kế tiếp</span><strong>{dateOnly(device.nextInspectionDate)}</strong>
    {'purchaseCost' in device&&<><span>Giá trị ghi nhận</span><strong>{device.purchaseCost==null?'—':Number(device.purchaseCost).toLocaleString('vi-VN')+' đ'}</strong></>}
  </div>
  {canEditMetadata&&<div className="th-device-edit-block">
    <button type="button" className="th-device-edit-open" aria-expanded={editingInfo} onClick={()=>setEditingInfo(v=>!v)}>{editingInfo?'Đóng chỉnh sửa':'Chỉnh sửa thông tin'}</button>
    {editingInfo&&<Form button="Lưu thay đổi" cancel={()=>setEditingInfo(false)} onSubmit={async f=>{
      const b=valueOf(f);
      await api('/devices/'+device.id,{method:'PATCH',body:{name:b.name,maker:b.maker,model:b.model,serialNumber:b.serialNumber,
        receivedDate:b.receivedDate||null,commissionedDate:b.commissionedDate||null,warrantyUntil:b.warrantyUntil||null}});
      setEditingInfo(false);reloadParent();reload();
    }}>
      <TextInput label="Tên thiết bị" name="name" required defaultValue={device.name}/>
      <TextInput label="Hãng" name="maker" defaultValue={device.maker||''}/>
      <TextInput label="Model" name="model" defaultValue={device.model||''}/>
      <TextInput label="Serial" name="serialNumber" defaultValue={device.serialNumber||''}/>
      <TextInput label="Ngày nhập" name="receivedDate" type="date" defaultValue={device.receivedDate||''}/>
      <TextInput label="Đưa vào sử dụng" name="commissionedDate" type="date" defaultValue={device.commissionedDate||''}/>
      <TextInput label="Bảo hành đến" name="warrantyUntil" type="date" defaultValue={device.warrantyUntil||''}/>
    </Form>}
  </div>}
  <ErrorText error={error}/>{loading?<Spinner/>:<>
    <h3>Tài liệu kỹ thuật</h3><div className="document-list">{(data.attachments||[]).map(a=><div key={a.id}><span>{a.name} <small>({Math.round(a.size/1024)} KB){a.repairTicketId?` · Phiếu sửa #${a.repairTicketId}`:a.serviceTaskId?` · Công việc #${a.serviceTaskId}`:""}</small></span><Action onClick={()=>download(`/attachments/${a.id}/download`,a.name)}>Tải tệp</Action></div>)}</div>
    {canUpload&&<><ErrorText error={uploadError}/><form className="upload-box" onSubmit={async e=>{
      e.preventDefault();if(uploadPhase!=='idle')return;
      const form=e.currentTarget;const file=form.elements.file.files[0];if(!file)return;
      const formData=new FormData();formData.append('file',file);const link=form.elements.job?.value;
      const params=link?`?${link.startsWith('repair')?'repairTicketId':'serviceTaskId'}=${link.split(':')[1]}`:'';
      const started=timeNow();setUploadPhase('busy');setUploadError('');
      try{await api(`/devices/${device.id}/attachments${params}`,{method:'POST',formData});await showMinimumBusy(started);form.reset();reload();setUploadPhase('ok');setTimeout(()=>setUploadPhase('idle'),SUCCESS_MS);}
      catch(err){setUploadError(err.message);setUploadPhase('idle');}
    }}>
      <input aria-label="Tệp tài liệu" name="file" type="file" required accept=".pdf,.png,.jpg,.jpeg,.docx,.xlsx"/>
      <SearchableNativeSelect name="job" aria-label="Liên kết công việc"><option value="">Tài liệu chung của thiết bị</option>
        {repairOptions.filter(r=>r.deviceId===device.id).map(r=><option key={'repair'+r.id} value={`repair:${r.id}`}>Phiếu sửa #{r.id}</option>)}
        {taskOptions.filter(t=>t.deviceId===device.id).map(t=><option key={'task'+t.id} value={`service:${t.id}`}>Công việc #{t.id}</option>)}
      </SearchableNativeSelect><SaveButton type="submit" className="upload-button" phase={uploadPhase}>Tải tài liệu lên</SaveButton></form></>}
    <h3>Lịch sử thiết bị</h3><Table headers={['Thời gian','Nghiệp vụ','Từ','Đến','Người thực hiện','Nội dung']} rows={(data.history||[]).map(e=>[date(e.occurredAt),e.action,e.fromRoom,e.toRoom,e.actor,e.detail])}/>
  </>}
  {canEdit&&<div className="two-panel detail-actions"><Panel title="Điều chuyển thiết bị"><Form button="Ghi điều chuyển" onSubmit={async f=>{
    const b=valueOf(f);
    requireChangedLocation(currentRoomId,b.roomId);
    await api(`/devices/${device.id}/move`,{method:'POST',body:{roomId:numeric(b.roomId),reason:b.reason}});
    setDestination('');reloadParent();reload()}}>
    <label className="field"><span>Phòng đến (để trống = kho)</span>
      <SearchableNativeSelect name="roomId" value={destination} onChange={e=>setDestination(e.target.value)} required={currentRoomId===null}>
        <option value="" disabled={currentRoomId===null}>
          {currentRoomId===null?'Chọn phòng nhận (thiết bị đang ở kho)':'Kho chính'}
        </option>
        {availableRooms.map(room=><option key={room.id} value={room.id}>
          {room.code} · {room.name}
        </option>)}
      </SearchableNativeSelect>
    </label>
    <TextArea label="Lý do điều chuyển" name="reason" required/>
    </Form>
    {currentRoomId===null&&availableRooms.length===0&&<p className="muted">Chưa có phòng đang hoạt động để điều chuyển thiết bị từ kho.</p>}
    </Panel>
    <Panel title="Lịch bảo dưỡng và kiểm định"><Form button="Cập nhật lịch" onSubmit={async f=>{
      const b=valueOf(f);await api(`/devices/${device.id}/plan`,{method:'POST',body:{maintenanceEveryDays:numeric(b.maintenanceEveryDays),nextMaintenanceDate:b.nextMaintenanceDate||null,
        inspectionEveryDays:numeric(b.inspectionEveryDays),nextInspectionDate:b.nextInspectionDate||null}});reloadParent()}}>
      <TextInput label="Chu kỳ bảo dưỡng (ngày)" name="maintenanceEveryDays" type="number" min={1} defaultValue={device.maintenanceEveryDays||''}/>
      <TextInput label="Bảo dưỡng tiếp theo" name="nextMaintenanceDate" type="date" defaultValue={device.nextMaintenanceDate||''}/>
      <TextInput label="Chu kỳ kiểm định (ngày)" name="inspectionEveryDays" type="number" min={1} defaultValue={device.inspectionEveryDays||''}/>
      <TextInput label="Kiểm định tiếp theo" name="nextInspectionDate" type="date" defaultValue={device.nextInspectionDate||''}/>
    </Form></Panel></div>}
  {canEdit&&device.status!=='OUT_OF_SERVICE'&&<Action feedback danger onClick={async()=>{const reason=prompt('Lý do ngừng sử dụng thiết bị');if(!reason)return false;
    await api(`/devices/${device.id}/status`,{method:'POST',body:{status:'OUT_OF_SERVICE',reason}});reloadParent()}}>Ngừng sử dụng thiết bị</Action>}
  </section>;
}
export default function DevicesPage({user}){
  const canEdit=['VTTB_HEAD','VTTB_STAFF'].includes(user.role);const tech=user.role==='TECHNICIAN';
  const {data,loading,error,reload}=useLoad({devices:'/devices',...(!tech?{rooms:'/rooms'}:{}),...(canEdit?{receiving:'/receiving-checks'}:{}),...(canEdit||tech?{repairs:'/repairs',tasks:'/service/tasks'}:{})});
  const [selected,setSelected]=useState(null);const [query,setQuery]=useState('');
  const rooms=data.rooms||[],devices=data.devices||[],active=devices.find(d=>d.id===selected);
  const visibleDevices=devices.filter(d=>(d.code+' '+d.name+' '+(d.model||'')).toLowerCase().includes(query.toLowerCase()));
  const expandedIndex=visibleDevices.findIndex(d=>d.id===selected);
  return <Page title="Thiết bị y tế" description="Mỗi thiết bị có mã riêng, vị trí hiện tại và lịch sử chuyển giao, bảo dưỡng, sửa chữa.">
    <ErrorText error={error}/>{loading?<Spinner/>:<><Panel title={`Danh mục thiết bị (${devices.length})`} actions={<input aria-label="Tìm thiết bị" className="search-field" placeholder="Tìm mã, tên, model..." value={query} onChange={e=>setQuery(e.target.value)}/> }>
      <Table headers={['Mã','Tên thiết bị','Model','Vị trí','Trạng thái','Bảo dưỡng kế tiếp','Chi tiết']} rows={visibleDevices.map(d=>[
        <strong>{d.code}</strong>,d.name,d.model||'—',d.roomName,<State value={d.status}/>,dateOnly(d.nextMaintenanceDate),
        <button type="button" className="button-text button-detail" aria-expanded={d.id===selected} onClick={()=>setSelected(d.id===selected?null:d.id)}>{d.id===selected?'Thu gọn':'Xem chi tiết'}</button>
      ])} expandedIndex={expandedIndex} expandedContent={active&&<Details key={active.id} device={active} canEdit={canEdit} canEditMetadata={user.role==='VTTB_HEAD'} canUpload={canEdit||tech}
        rooms={rooms} repairOptions={data.repairs||[]} taskOptions={data.tasks||[]} reloadParent={reload}/>}/>
    </Panel>
      {canEdit&&<Panel title="Tiếp nhận thiết bị">
        <Form button="Thêm thiết bị" onSubmit={async f=>{const b=valueOf(f);await api('/devices',{method:'POST',body:{...b,roomId:numeric(b.roomId),receivingCheckId:numeric(b.receivingCheckId),openingInventory:Boolean(b.openingInventory),
          receivedDate:b.receivedDate||null,commissionedDate:b.commissionedDate||null,warrantyUntil:b.warrantyUntil||null}});reload()}}>
          <TextInput label="Mã thiết bị" name="code" required/><TextInput label="Tên thiết bị" name="name" required/>
          <TextInput label="Hãng" name="maker"/><TextInput label="Model" name="model"/><TextInput label="Serial" name="serialNumber"/>
          <TextInput label="Ngày nhập" name="receivedDate" type="date" defaultValue={localDate()}/>
          <TextInput label="Đưa vào sử dụng" name="commissionedDate" type="date"/>
          <TextInput label="Bảo hành đến" name="warrantyUntil" type="date"/>
          <SelectInput label="Vị trí (để trống = kho)" name="roomId" options={options(rooms.filter(r=>r.active))}/>
          <SelectInput label="Chứng từ Kế toán" name="receivingCheckId" options={(data.receiving||[]).filter(c=>c.kind==='DEVICE').map(c=>({value:c.id,label:`${c.referenceCode} · ${c.summary}`}))}/>
          <label className="field checkbox-field"><input type="checkbox" name="openingInventory"/> Thiết bị tồn đầu khi bàn giao</label>
        </Form>
      </Panel>}
    </>}
  </Page>;
}
