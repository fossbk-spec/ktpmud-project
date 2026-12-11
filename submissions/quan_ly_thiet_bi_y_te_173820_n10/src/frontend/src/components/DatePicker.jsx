// Giao diện lịch dựa trên Lucian UX/UI Prompt #431 · MIT License (c) 2026 Seokwoooo
// https://lucianlabs.dev/uxui-prompt/#431
// Chuyển thể cho React, tiếng Việt; không dùng giới hạn/ngày mẫu của bản demo.
import React, {useEffect, useId, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {CalendarDays, ChevronLeft, ChevronRight} from 'lucide-react';
import {localDate} from '../api';
import {dateISO,dateParts,daysInMonth,displayDate,isISODate,monthHasDate,shiftDay,shiftMonth,weekdayMonday,withinDateRange} from './calendarDate';
import {calendarPlacement} from './calendarPlacement';

const WEEKDAYS=['T2','T3','T4','T5','T6','T7','CN'];
const MONTHS=['Tháng 1','Tháng 2','Tháng 3','Tháng 4','Tháng 5','Tháng 6','Tháng 7','Tháng 8','Tháng 9','Tháng 10','Tháng 11','Tháng 12'];
const defaultValueOf = value => isISODate(value)?value:'';

export default function DatePicker({id,name,value,defaultValue='',onChange,min,max,required=false,disabled=false,placeholder='Chọn ngày',className='',onBlur,onFocus,...rest}){
  const generatedId=useId();
  const inputId=id||generatedId;
  const controlled=value!==undefined;
  const [ownDate,setOwnDate]=useState(()=>defaultValueOf(defaultValue));
  const date=controlled?defaultValueOf(value):ownDate;
  const [open,setOpen]=useState(false);
  const [month,setMonth]=useState(()=>{const [y,m]=dateParts(date)||dateParts(localDate());return [y,m];});
  const [direction,setDirection]=useState('none');
  const [focused,setFocused]=useState('');
  const [floatingPosition,setFloatingPosition]=useState(null);
  const pickerRef=useRef(null),triggerRef=useRef(null),inputRef=useRef(null),gridRef=useRef(null),popoverRef=useRef(null),closeTimerRef=useRef(null);
  const [year,mon]=month;
  const monthCode=`${year}-${String(mon).padStart(2,'0')}`;
  const dayCount=daysInMonth(year,mon),offset=weekdayMonday(year,mon,1);
  const today=localDate();
  const selectedIndex=date.startsWith(monthCode)?offset+Number(date.slice(8))-1:-1;
  const canPrev=monthHasDate(...shiftMonth(year,mon,-1),min,max);
  const canNext=monthHasDate(...shiftMonth(year,mon,1),min,max);
  const dayCells=useMemo(()=>Array.from({length:42},(_,i)=>{
    const n=i-offset+1;
    return n>=1&&n<=dayCount?dateISO(year,mon,n):null;
  }),[year,mon,offset,dayCount]);
  const activeDate=focused&&focused.startsWith(monthCode)?focused:(date.startsWith(monthCode)?date:dayCells.find(d=>withinDateRange(d,min,max))||'');

  function emit(next){
    if(!controlled)setOwnDate(next);
    onChange?.({target:{name,value:next,id:inputId},currentTarget:{name,value:next,id:inputId}});
  }
  function choose(next){
    if(!withinDateRange(next,min,max))return;
    emit(next);setFocused(next);
    clearTimeout(closeTimerRef.current);
    closeTimerRef.current=setTimeout(()=>{setOpen(false);triggerRef.current?.focus();},230);
  }
  function show(){
    if(disabled)return;
    const [y,m]=dateParts(date)||dateParts(localDate());
    setMonth([y,m]);setDirection('none');setFocused(withinDateRange(date,min,max)?date:'');setFloatingPosition(null);setOpen(v=>!v);
  }
  function navigate(delta){
    const [ny,nm]=shiftMonth(year,mon,delta);
    if(!monthHasDate(ny,nm,min,max))return;
    setMonth([ny,nm]);setDirection(delta<0?'prev':'next');
    const candidate=date.startsWith(dateISO(ny,nm,1).slice(0,7))?date:dateISO(ny,nm,1);
    setFocused(withinDateRange(candidate,min,max)?candidate:'');
  }
  function focusDay(next){
    if(!withinDateRange(next,min,max))return;
    const [ny,nm]=dateParts(next);
    if(ny!==year||nm!==mon){setMonth([ny,nm]);setDirection(next<monthCode?'prev':'next');}
    setFocused(next);
  }
  function onGridKeyDown(e){
    const current=focused||activeDate||dateISO(year,mon,1);
    let next='';
    switch(e.key){
      case 'ArrowRight':next=shiftDay(current,1);break;
      case 'ArrowLeft':next=shiftDay(current,-1);break;
      case 'ArrowDown':next=shiftDay(current,7);break;
      case 'ArrowUp':next=shiftDay(current,-7);break;
      case 'Home':next=shiftDay(current,-weekdayMonday(...dateParts(current)));break;
      case 'End':next=shiftDay(current,6-weekdayMonday(...dateParts(current)));break;
      case 'PageUp':{const [y,m,d]=dateParts(current);const [ny,nm]=shiftMonth(y,m,e.shiftKey?-12:-1);next=dateISO(ny,nm,Math.min(d,daysInMonth(ny,nm)));break;}
      case 'PageDown':{const [y,m,d]=dateParts(current);const [ny,nm]=shiftMonth(y,m,e.shiftKey?12:1);next=dateISO(ny,nm,Math.min(d,daysInMonth(ny,nm)));break;}
      case 'Escape':setOpen(false);triggerRef.current?.focus();e.preventDefault();return;
      default:return;
    }
    e.preventDefault();focusDay(next);
  }
  useEffect(()=>()=>clearTimeout(closeTimerRef.current),[]);
  // Cửa sổ nổi được portal ra body: tránh bị cắt bởi bảng cuộn và ancestor có transform.
  // Tính theo viewport khi mở, cuộn (kể cả container cuộn), xoay màn hình hoặc resize.
  useLayoutEffect(()=>{
    if(!open)return;
    const update=()=>{
      const trigger=triggerRef.current, popup=popoverRef.current;
      if(!trigger||!popup)return;
      const rect=trigger.getBoundingClientRect();
      const viewport=window.visualViewport;
      const vLeft=viewport?.offsetLeft??0, vTop=viewport?.offsetTop??0;
      const vWidth=viewport?.width??window.innerWidth, vHeight=viewport?.height??window.innerHeight;
      const next=calendarPlacement(rect,popup.scrollHeight,{left:vLeft,top:vTop,width:vWidth,height:vHeight});
      setFloatingPosition(prev=>prev&&Object.keys(next).every(key=>next[key]===prev[key])?prev:next);
    };
    update();
    window.addEventListener('resize',update);
    window.addEventListener('scroll',update,true);
    window.visualViewport?.addEventListener('resize',update);
    window.visualViewport?.addEventListener('scroll',update);
    return()=>{
      window.removeEventListener('resize',update);
      window.removeEventListener('scroll',update,true);
      window.visualViewport?.removeEventListener('resize',update);
      window.visualViewport?.removeEventListener('scroll',update);
    };
  },[open]);
  useEffect(()=>{
    if(!open)return;
    const outside=e=>{if(!pickerRef.current?.contains(e.target)&&!popoverRef.current?.contains(e.target))setOpen(false);};
    const esc=e=>{if(e.key==='Escape'){setOpen(false);triggerRef.current?.focus();}};
    document.addEventListener('pointerdown',outside);document.addEventListener('keydown',esc);
    return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',esc);};
  },[open]);
  useEffect(()=>{
    if(!open)return;
    const el=gridRef.current?.querySelector('[data-calendar-focus="true"]');
    if(el)el.focus({preventScroll:true});
  },[open,monthCode,focused]);
  useEffect(()=>{
    const form=inputRef.current?.form;
    if(!form||controlled)return;
    const handle=()=>{setOwnDate(defaultValueOf(defaultValue));setOpen(false);};
    form.addEventListener('reset',handle);
    return()=>form.removeEventListener('reset',handle);
  },[controlled,defaultValue]);
  return <div className={`th-date-picker ${className}`} ref={pickerRef}>
    <input ref={inputRef} id={`${inputId}-native`} className="th-date-native" type="date" name={name}
      value={date} min={min} max={max} required={required} disabled={disabled} tabIndex={-1}
      aria-hidden="true" onChange={e=>emit(e.target.value)} onInvalid={e=>{e.preventDefault();setOpen(true);triggerRef.current?.focus();}}
      {...Object.fromEntries(Object.entries(rest).filter(([key])=>key.startsWith('data-')))}/>
    <button ref={triggerRef} id={inputId} type="button" className="th-date-trigger" onClick={show} disabled={disabled}
      aria-label={`${rest['aria-label']||name||'Ngày'}: ${displayDate(date)||placeholder}`}
      aria-controls={`${inputId}-calendar`} aria-expanded={open} aria-haspopup="dialog"
      onBlur={onBlur} onFocus={onFocus}>
      <span className={date?'':'th-date-placeholder'}>{displayDate(date)||placeholder}</span>
      <CalendarDays size={17} aria-hidden="true"/>
    </button>
    {open&&createPortal(<div ref={popoverRef} id={`${inputId}-calendar`} role="dialog" aria-label={`Chọn ngày ${name||''}`}
      className="th-date-popover th-calendar-floating" data-placement={floatingPosition?.placement||undefined} style={{top:floatingPosition?.top,left:floatingPosition?.left,width:floatingPosition?.width,maxHeight:floatingPosition?.maxHeight,visibility:floatingPosition?'visible':'hidden'}}
      onKeyDown={onGridKeyDown} onBlur={e=>{
        if(!popoverRef.current?.contains(e.relatedTarget)&&!pickerRef.current?.contains(e.relatedTarget))setOpen(false);
      }}>
      <div className="th-calendar-header">
        <strong aria-live="polite">{MONTHS[mon-1]} {year}</strong>
        <button type="button" className="th-calendar-nav" aria-label="Tháng trước" onClick={()=>navigate(-1)} disabled={!canPrev}><ChevronLeft size={17}/></button>
        <button type="button" className="th-calendar-nav" aria-label="Tháng sau" onClick={()=>navigate(1)} disabled={!canNext}><ChevronRight size={17}/></button>
      </div>
      <div className="th-calendar-weekdays" aria-hidden="true">{WEEKDAYS.map((w,i)=><span key={i}>{w}</span>)}</div>
      <div className="th-calendar-grid-wrap">
        {selectedIndex>=0&&<span aria-hidden="true" className="th-calendar-marker" style={{left:`${(selectedIndex%7+.5)*100/7}%`,top:`${Math.floor(selectedIndex/7)*36+2}px`}}/>}
        <div key={monthCode} ref={gridRef} className="th-calendar-grid" data-move={direction} role="grid" aria-label={`${MONTHS[mon-1]} ${year}`}>
          {dayCells.map((iso,i)=>iso ? <button type="button" key={iso} className="th-calendar-day" role="gridcell"
            disabled={!withinDateRange(iso,min,max)} aria-selected={date===iso} aria-current={today===iso?'date':undefined}
            aria-label={`${Number(iso.slice(8))} ${MONTHS[mon-1].toLowerCase()} năm ${year}${today===iso?', hôm nay':''}`}
            tabIndex={activeDate===iso?0:-1} data-calendar-focus={activeDate===iso?'true':undefined}
            onClick={()=>choose(iso)}>{Number(iso.slice(8))}</button> : <span aria-hidden="true" key={`blank-${i}`}/>)}
        </div>
      </div>
      {!required&&<div className="th-calendar-footer"><button type="button" onClick={()=>{emit('');setOpen(false);triggerRef.current?.focus();}}>Xóa ngày</button></div>}
    </div>,document.body)}
  </div>;
}
