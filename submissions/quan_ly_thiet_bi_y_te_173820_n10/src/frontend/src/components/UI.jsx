import React, { useEffect, useId, useState } from 'react';
import { Eye, EyeOff, Check } from 'lucide-react';
import DatePicker from './DatePicker';
import SearchableNativeSelect from './SearchableNativeSelect';
import {showMinimumBusy,SUCCESS_MS,timeNow} from './saveTiming';
import { api, fmt, dateOnly, status } from '../api';
export function useLoad(paths, deps = []) {
  const [data, setData] = useState({});const [loading, setLoading] = useState(true);const [error, setError] = useState('');const [rev, setRev] = useState(0);
  const key = JSON.stringify(paths);
  useEffect(() => {
    let alive = true;setLoading(true);setError('');
    Promise.all(Object.entries(paths).map(async ([name, path]) => [name, await api(path)])).then(entries => {
      if(alive) setData(Object.fromEntries(entries));
    }).catch(e => {if(alive) setError(e.message);}).finally(() => {if(alive) setLoading(false);});
    return () => {alive=false;};
  }, [key, rev, ...deps]);
  return {data, loading, error, reload:()=>setRev(v=>v+1)};
}
export function Page({title, description, children, right}) {
  return <section className="page"><header className="page-head"><div><h1>{title}</h1></div>{right}</header>{children}</section>;
}
export function Panel({title, children, actions}){return <section className="panel"><header className="panel-head"><h2>{title}</h2>{actions}</header>{children}</section>}
export function ErrorText({error}) {return error ? <div role="alert" className="error">{error}</div> : null;}
export function Empty({message='Chưa có dữ liệu.'}){return <p className="empty">{message}</p>}
export function Spinner(){return <div className="muted">Đang tải dữ liệu…</div>}
// Tất cả trường mật khẩu dùng chung nút mắt, kể cả mật khẩu đăng nhập và mật khẩu nhân viên.
export function TextInput({label, name, type='text', required=false, defaultValue, min, max, placeholder, step, disabled, id, ...rest}){
  const generatedId = useId();
  const inputId = id || generatedId;
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  const inputProps = {
    id: inputId, name, type: isPassword && visible ? 'text' : type,
    required, defaultValue, min, max, step, placeholder, disabled, ...rest
  };
  return <div className="field">
    <label htmlFor={inputId}>{label}{required && ' *'}</label>
    {type === 'date' ? <DatePicker {...inputProps} aria-label={label} onChange={rest.onChange}/> : isPassword ? <div className="password-wrap">
      <input {...inputProps}/>
      <button type="button" className="password-toggle"
        aria-label={`${visible ? 'Ẩn' : 'Hiện'} mật khẩu: ${label}`}
        aria-controls={inputId} aria-pressed={visible}
        title={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
        onClick={() => setVisible(v => !v)}>
        {visible ? <EyeOff size={18} aria-hidden="true"/> : <Eye size={18} aria-hidden="true"/>}
      </button>
    </div> : <input {...inputProps}/>}
  </div>;
}
// TH-UPGRADE-DEVICE-SEARCH-20261129
export function SelectInput({label,name,options=[],required=false,empty='Chọn...',defaultValue='',disabled=false,onChange}){
  return <div className="field"><span>{label}{required&&' *'}</span>
    <SearchableNativeSelect name={name} required={required} defaultValue={defaultValue} disabled={disabled} onChange={onChange} aria-label={label}>
      <option value="">{empty}</option>{options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
    </SearchableNativeSelect>
  </div>;
}

export const options = (rows, labelKey='name') => (rows||[]).map(x=>({value:x.id,label:`${x.code ? x.code+' · ' : ''}${x[labelKey]}`}));
export function TextArea({label,name,required=false,rows=2,placeholder}){return <label className="field"><span>{label}{required&&' *'}</span><textarea name={name} rows={rows} required={required} placeholder={placeholder}/></label>}
// Nút xác nhận sau khi Promise của thao tác được resolve. Không mô phỏng API bằng timer.
// Hiệu ứng được giới hạn trong .main-content ở save-feedback.css.
export function SaveButton({children,phase='idle',type='button',className='',disabled=false,onClick,...rest}){
  return <button type={type} className={`th-save-button ${className}`} data-save-phase={phase}
      disabled={disabled || phase!=='idle'} aria-busy={phase==='busy'} onClick={onClick} {...rest}>
    <span className="th-save-label">{children}</span>
    <span className="th-save-spinner" aria-hidden="true"/>
    <Check className="th-save-check" aria-hidden="true" size={18}/>
    <span className="sr-only" role="status">{phase==='busy'?'Đang xử lý':phase==='ok'?'Đã lưu thành công':''}</span>
  </button>;
}
export function Form({children,onSubmit,button='Lưu thông tin',cancel,className=''}) {
  const [phase,setPhase]=useState('idle');const [error,setError]=useState('');
  const phaseRef=React.useRef('idle'),timeoutRef=React.useRef(null);
  React.useEffect(()=>()=>clearTimeout(timeoutRef.current),[]);
  async function submit(event){
    event.preventDefault();if(phaseRef.current!=='idle')return;
    const form=event.currentTarget;const started=timeNow();phaseRef.current='busy';setPhase('busy');setError('');
    try {
      const result=await onSubmit(form);
      if(result===false){phaseRef.current='idle';setPhase('idle');return;}
      await showMinimumBusy(started);
      form.reset();phaseRef.current='ok';setPhase('ok');
      timeoutRef.current=setTimeout(()=>{phaseRef.current='idle';setPhase('idle');},SUCCESS_MS);
    }catch(e){setError(e?.message||'Không thể lưu dữ liệu');phaseRef.current='idle';setPhase('idle');}
  }
  return <form onSubmit={submit} className={'form '+className}><ErrorText error={error}/><div className="form-grid">{children}</div>
    <div className="form-buttons"><SaveButton type="submit" phase={phase}>{phase==='busy'?'Đang xử lý...':button}</SaveButton>{cancel && <button type="button" className="button-secondary" onClick={cancel}>Hủy</button>}</div></form>;
}
export function Table({headers, rows, empty='Chưa có dữ liệu.',expandedIndex=-1,expandedContent=null}){
  if (!rows?.length) return <Empty message={empty}/>;
  return <div className="table-wrap"><table><thead><tr>{headers.map((h,i)=><th key={i}>{h}</th>)}</tr></thead><tbody>{rows.map((cells,i)=><React.Fragment key={i}><tr>{cells.map((cell,j)=><td key={j}>{cell??'—'}</td>)}</tr>{i===expandedIndex&&expandedContent&&<tr className="th-device-expanded-row"><td colSpan={headers.length}>{expandedContent}</td></tr>}</React.Fragment>)}</tbody></table></div>;
}

export function Pill({children,urgent=false,tone=''}){return <span className={['pill',urgent?'pill-urgent':'',tone&&`pill-${tone}`].filter(Boolean).join(' ')}>{children}</span>}
export function State({value,urgent=false}){
  const tone=['APPROVED','COMPLETED','RECEIVED','IN_USE'].includes(value)?'success':
    ['REJECTED','OPEN'].includes(value)?'danger':['PENDING','WAITING_CONFIRM','NEW'].includes(value)?'warning':'';
  return <Pill urgent={urgent} tone={tone}>{status(value)}</Pill>;
}
export function D({value}){return dateOnly(value)}
export function F({value}){return fmt(value)}
export function Action({children,onClick,disabled=false,danger=false,success=false,highlight=false,blue=false,feedback=false}){
  const [phase,setPhase]=useState('idle');const [error,setError]=useState('');
  const phaseRef=React.useRef('idle'),timeoutRef=React.useRef(null);
  React.useEffect(()=>()=>clearTimeout(timeoutRef.current),[]);
  const run=async()=>{
    if(phaseRef.current!=='idle')return;
    const started=timeNow();phaseRef.current='busy';setPhase('busy');setError('');
    try{
      const result=await onClick();
      if(feedback&&result!==false){await showMinimumBusy(started);phaseRef.current='ok';setPhase('ok');timeoutRef.current=setTimeout(()=>{phaseRef.current='idle';setPhase('idle');},SUCCESS_MS);}
      else{phaseRef.current='idle';setPhase('idle');}
    }catch(e){setError(e?.message||'Không thể thực hiện thao tác');phaseRef.current='idle';setPhase('idle');}
  };
  const className='button-quiet'+(danger?' danger':success?' success':'')+(highlight?' avatar-highlight':'')+(blue?' blue':'');
  return <span className="inline-action">{feedback?
    <SaveButton className={className} disabled={disabled} phase={phase} onClick={run}>{children}</SaveButton>:
    <button type="button" className={className} disabled={disabled||phase==='busy'} onClick={run}>{phase==='busy'?'...':children}</button>}
    {error&&<span className="action-error" role="alert" title={error}>{error}</span>}</span>;
}
export function Notice({message}){return message && <div className="notice" role="status">{message}</div>}
