/* Toàn Hùng – bộ lọc dùng chung; hiệu ứng tham chiếu Lucian UX/UI Prompt #413.
 * MIT License (c) 2026 Seokwoooo – https://lucianlabs.dev/uxui-prompt/#413
 * Viết lại bằng React, không dùng JavaScript mẫu/href giả và không thay đổi các select nhập liệu.
 */
import React, {useEffect, useId, useMemo, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {ChevronDown, Check} from 'lucide-react';
import '../filter-motion.css';

function textOf(node){
  if(node === null || node === undefined || typeof node === 'boolean') return '';
  if(typeof node === 'string' || typeof node === 'number') return String(node);
  if(Array.isArray(node)) return node.map(textOf).join('');
  return React.isValidElement(node) ? textOf(node.props.children) : '';
}
function collect(children){
  const output=[];
  React.Children.forEach(children,child=>{
    if(!React.isValidElement(child))return;
    if(child.type === 'option'){
      output.push({value:String(child.props.value??''),label:textOf(child.props.children),disabled:Boolean(child.props.disabled)});
    } else if (child.type === React.Fragment || child.type === 'optgroup'){
      output.push(...collect(child.props.children));
    }
  });
  return output;
}
export default function FilterSelect({children,value,defaultValue='',onChange,id,className='',disabled=false,
  'aria-label':ariaLabel, title}){
  const options=useMemo(()=>collect(children),[children]);
  const [internal,setInternal]=useState(String(defaultValue??''));
  const chosen=String((value===undefined?internal:value)??'');
  const selected=options.find(o=>o.value===chosen)||options[0];
  const [open,setOpen]=useState(false), [highlight,setHighlight]=useState(0), [position,setPosition]=useState(null);
  const root=useRef(null),trigger=useRef(null),panel=useRef(null),items=useRef([]);
  const listId=useId();
  function relocate(){
    if(!trigger.current)return;
    const r=trigger.current.getBoundingClientRect(),margin=10,gap=5;
    const panelHeight=Math.min(320,options.length*42+12);
    const below=window.innerHeight-r.bottom-margin-gap;
    const above=r.top-margin-gap;
    const upwards=below<Math.min(220,panelHeight)&&above>below;
    const available=Math.max(100,upwards?above:below);
    const maxHeight=Math.min(320,available);
    const left=Math.min(Math.max(margin,r.left),Math.max(margin,window.innerWidth-Math.min(r.width,320)-margin));
    setPosition({top:upwards?Math.max(margin,r.top-gap-maxHeight):Math.min(window.innerHeight-margin,r.bottom+gap),
      left,width:Math.min(Math.max(r.width,172),window.innerWidth-margin*2),maxHeight,upwards});
  }
  useEffect(()=>{
    if(!open)return;
    relocate();
    const refresh=()=>relocate();
    const outside=e=>{
      if(!root.current?.contains(e.target)&&!panel.current?.contains(e.target))setOpen(false);
    };
    document.addEventListener('pointerdown',outside,true);
    window.addEventListener('resize',refresh);
    window.addEventListener('scroll',refresh,true);
    return()=>{
      document.removeEventListener('pointerdown',outside,true);
      window.removeEventListener('resize',refresh);
      window.removeEventListener('scroll',refresh,true);
    };
  },[open,options.length]);
  useEffect(()=>{
    if(open && panel.current){const el=items.current[highlight];if(el)el.focus({preventScroll:true});}
  },[open,highlight,position?.top]);
  function show(){
    if(disabled)return;
    setHighlight(Math.max(0,options.findIndex(o=>o.value===chosen&&!o.disabled)));
    setOpen(true);
  }
  function pick(opt){
    if(!opt||opt.disabled)return;
    if(value===undefined)setInternal(opt.value);
    if(opt.value!==chosen)onChange?.({target:{value:opt.value}});
    setOpen(false);
    trigger.current?.focus({preventScroll:true});
  }
  function move(direction){
    const n=options.length;
    for(let i=1;i<=n;i++){
      const k=(highlight+direction*i+n*(Math.abs(direction)+1))%n;
      if(!options[k].disabled){setHighlight(k);return;}
    }
  }
  function handleKey(e){
    if(['ArrowDown','ArrowUp'].includes(e.key)){
      e.preventDefault();if(!open)show(); else move(e.key==='ArrowDown'?1:-1);
    }else if(e.key==='Home'&&open){e.preventDefault();setHighlight(Math.max(0,options.findIndex(x=>!x.disabled)));}
    else if(e.key==='End'&&open){e.preventDefault();const i=options.map(x=>!x.disabled).lastIndexOf(true);setHighlight(Math.max(0,i));}
    else if((e.key==='Enter'||e.key===' ')&&open){e.preventDefault();pick(options[highlight]);}
    else if((e.key==='Enter'||e.key===' ')&&!open){e.preventDefault();show();}
    else if(e.key==='Escape'&&open){e.preventDefault();setOpen(false);trigger.current?.focus({preventScroll:true});}
    else if(e.key==='Tab'&&open){setOpen(false);}
  }
  return <div ref={root} className={'th-filter '+className}>
    <button ref={trigger} type="button" id={id} disabled={disabled}
      className="th-filter-trigger" aria-label={ariaLabel||title||'Lọc dữ liệu'} aria-haspopup="listbox"
      aria-expanded={open} aria-controls={open?listId:undefined} title={title||undefined}
      onClick={()=>open?setOpen(false):show()} onKeyDown={handleKey}>
      <span className="th-filter-value">{selected?.label||'Tất cả'}</span>
      <ChevronDown size={16} aria-hidden="true" className="th-filter-chevron"/>
    </button>
    {open && position && createPortal(<div ref={panel} id={listId} role="listbox" aria-label={ariaLabel||title||'Lọc dữ liệu'}
       className={'th-filter-panel '+(position.upwards?'th-filter-up':'')}
       style={{position:'fixed',left:position.left,top:position.top,width:position.width,maxHeight:position.maxHeight}} onKeyDown={handleKey}>
        {options.map((opt,index)=><button key={opt.value+'-'+index} ref={el=>{items.current[index]=el;}}
          type="button" role="option" disabled={opt.disabled} aria-selected={opt.value===chosen}
          tabIndex={index===highlight?0:-1}
          className={'th-filter-option '+(index===highlight?'th-filter-option-focus':'')}
          onPointerEnter={()=>setHighlight(index)} onClick={()=>pick(opt)}>
          <span>{opt.label}</span>{opt.value===chosen&&<Check size={15} aria-hidden="true"/>}
        </button>)}
      </div>,document.body)}
  </div>;
}
