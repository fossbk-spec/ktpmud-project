import React,{Children,useEffect,useId,useMemo,useRef,useState} from 'react';

// Tìm kiếm chỉ lọc lựa chọn đã được backend cấp quyền xem.
// Giữ select HTML gốc để bảo toàn name, required, FormData, onchange và kiểm tra của browser.
const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().trim();
const flatten=children=>Children.toArray(children).flatMap(child=>{
  if(!React.isValidElement(child))return [];
  if(child.type==='option')return [child];
  if(child.type==='optgroup')return Children.toArray(child.props.children).filter(n=>React.isValidElement(n)&&n.type==='option');
  return [];
});
export default function SearchableNativeSelect({children,ariaLabel, ...props}){
  const [search,setSearch]=useState('');
  const [currentValue,setCurrentValue]=useState(String(props.defaultValue??''));
  const selectRef=useRef(null);
  const uid=useId();
  useEffect(()=>{const form=selectRef.current?.form;if(!form)return;const reset=()=>{setSearch('');setCurrentValue(String(props.defaultValue??''));};form.addEventListener('reset',reset);return()=>form.removeEventListener('reset',reset)},[props.defaultValue]);
  const list=useMemo(()=>flatten(children),[children]);
  const term=normalize(search);
  const selected=props.value!==undefined?String(props.value):currentValue;
  const visible=list.filter(o=>!term || normalize(o.props.children).includes(term) || normalize(o.props.value).includes(term) || String(o.props.value??'')===selected);
  const tooMany=visible.length>90;
  const shown=tooMany?visible.filter((o,i)=>i<90||String(o.props.value??'')===selected):visible;
  return <div className="th-search-select">
    <input id={`${uid}-search`} type="search" autoComplete="off" className="th-search-select-query"
      aria-label={`Tìm trong ${props['aria-label']||ariaLabel||'danh sách lựa chọn'}`}
      placeholder="Nhập tên hoặc mã để tìm..." value={search} disabled={props.disabled}
      onChange={e=>setSearch(e.target.value)} onKeyDown={e=>{if(e.key==='Escape'){setSearch('');e.stopPropagation()}
        if(e.key==='ArrowDown'||e.key==='Enter'){e.preventDefault();e.currentTarget.nextElementSibling?.focus()}}}/>
    <select {...props} ref={selectRef} aria-label={props['aria-label']||ariaLabel} onChange={e=>{setCurrentValue(e.target.value);setSearch('');props.onChange?.(e)}}>
      {shown.length?shown:<option value="" disabled>Không tìm thấy kết quả phù hợp</option>}
    </select>
    {(tooMany||Boolean(term)&&shown.length<list.length)&&<span className="th-search-select-count" aria-live="polite">
      {tooMany?`Đang hiển thị ${shown.length}/${visible.length} kết quả, hãy nhập thêm`: `Có ${shown.length}/${list.length} lựa chọn phù hợp`}
    </span>}
  </div>;
}
