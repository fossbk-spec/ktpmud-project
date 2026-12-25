import React from 'react';
import {api,date,valueOf,numeric} from '../api';
import {ErrorText,Form,Page,Panel,SelectInput,Spinner,Table,TextInput,useLoad} from '../components/UI';
export default function ReceivingPage({user}){
  const {data,error,loading,reload}=useLoad({checks:'/receiving-checks'});
  return <Page title="Đối chiếu chứng từ" description="Kế toán xác minh số lượng và chứng từ trước khi VTTBYT tiếp nhận thiết bị hoặc vật tư mua mới.">
    <ErrorText error={error}/>{loading?<Spinner/>:<><Panel title="Chứng từ đã xác nhận"><Table headers={['Mã chứng từ','Nội dung','Loại','Số lượng','Đã tiếp nhận','Đối chiếu bởi','Ngày giờ',...(user.role==='ACCOUNTANT'||user.role==='DIRECTOR'?['Chi phí']:[])]}
      rows={(data.checks||[]).map(r=>[r.referenceCode,r.summary,r.kind==='DEVICE'?'Thiết bị':'Vật tư',r.quantity,r.allocatedQty,r.verifiedBy,date(r.verifiedAt),...(user.role==='ACCOUNTANT'||user.role==='DIRECTOR'?[r.totalCost==null?'—':Number(r.totalCost).toLocaleString('vi-VN')+' đ']:[])])}/></Panel>
      {user.role==='ACCOUNTANT'&&<Panel title="Xác nhận chứng từ mới"><Form button="Ghi nhận" onSubmit={async f=>{
        const b=valueOf(f);await api('/receiving-checks',{method:'POST',body:{...b,quantity:numeric(b.quantity),totalCost:numeric(b.totalCost)}});reload();}}>
        <TextInput label="Mã chứng từ" name="referenceCode" required/><TextInput label="Nội dung chứng từ" name="summary" required/>
        <SelectInput label="Loại" name="kind" required options={[{value:'DEVICE',label:'Thiết bị'},{value:'SUPPLY',label:'Vật tư tiêu hao'}]}/>
        <TextInput label="Số lượng đã đối chiếu" type="number" name="quantity" min={1} required/>
        <TextInput label="Tổng chi phí (VND)" type="number" name="totalCost" min={0} step="0.01"/>
      </Form></Panel>}</>}
  </Page>;
}
