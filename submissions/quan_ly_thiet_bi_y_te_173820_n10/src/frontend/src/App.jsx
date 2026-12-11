import React, {useEffect, useState} from 'react';
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { LayoutDashboard, Stethoscope, Boxes, ClipboardList, Wrench, CalendarClock, UsersRound,
  Building2, FileBarChart2, LogOut, Menu, ShieldCheck, PackageCheck, Clock3, ScrollText, KeyRound, UserRound, Eye, EyeOff, Check, LoaderCircle, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { api, roleNames, session, valueOf } from './api';
import { ErrorText, Form, Page, TextInput } from './components/UI';
import Avatar from './components/Avatar';
import CccdReveal from './components/CccdReveal';
import toanHungLogo from './assets/toan-hung-clinic-logo.png';
import Dashboard from './pages/Dashboard';
import RoomsPage from './pages/Rooms';
import EmployeesPage from './pages/Employees';
import DevicesPage from './pages/Devices';
import SuppliesPage from './pages/Supplies';
import RequestsPage from './pages/Requests';
import UsagePage from './pages/Usage';
import RepairsPage from './pages/Repairs';
import ServicePage from './pages/Service';
import PersonnelPage from './pages/Personnel';
import TemporaryPage from './pages/Temporary';
import ReceivingPage from './pages/Receiving';
import ReportsPage from './pages/Reports';
const MENU = [
  {path:'/',label:'Tổng quan',icon:LayoutDashboard},
  {path:'/devices',label:'Thiết bị',icon:Stethoscope},
  {path:'/supplies',label:'Vật tư & tồn kho',icon:Boxes, roles:['DIRECTOR','VTTB_HEAD','VTTB_STAFF','CLINIC_STAFF']},
  {path:'/requests',label:'Yêu cầu cấp vật tư',icon:ClipboardList,roles:['DIRECTOR','VTTB_HEAD','VTTB_STAFF','CLINIC_STAFF']},
  {path:'/repairs',label:'Báo hỏng, sửa chữa',icon:Wrench,roles:['DIRECTOR','VTTB_HEAD','VTTB_STAFF','TECHNICIAN','CLINIC_STAFF']},
  {path:'/service',label:'Bảo dưỡng, kiểm định',icon:CalendarClock,roles:['DIRECTOR','VTTB_HEAD','VTTB_STAFF','TECHNICIAN']},
  {path:'/usage',label:'Vật tư tiêu hao',icon:Clock3,roles:['DIRECTOR','VTTB_HEAD','VTTB_STAFF','CLINIC_STAFF']},
  {path:'/rooms',label:'Phòng & ca làm',icon:Building2,roles:['DIRECTOR','ACCOUNTANT','VTTB_HEAD','VTTB_STAFF','CLINIC_STAFF']},
  {path:'/employees',label:'Nhân viên',icon:UsersRound,roles:['DIRECTOR','VTTB_HEAD']},
  {path:'/personnel',label:'Phê duyệt nhân sự',icon:ShieldCheck,roles:['DIRECTOR','VTTB_HEAD']},
  {path:'/temporary',label:'Hỗ trợ phòng tạm thời',icon:UserRound,roles:['DIRECTOR','VTTB_HEAD','CLINIC_STAFF']},
  {path:'/receiving',label:'Đối chiếu chứng từ',icon:PackageCheck,roles:['DIRECTOR','ACCOUNTANT','VTTB_HEAD','VTTB_STAFF']},
  {path:'/reports',label:'Báo cáo Excel & nhật ký',icon:FileBarChart2,roles:['DIRECTOR','ACCOUNTANT','VTTB_HEAD','VTTB_STAFF','TECHNICIAN']},
];
function Login({onLogin}){
  const [code,setCode]=useState('');
  const [password,setPassword]=useState('');
  const [showPassword,setShowPassword]=useState(false);
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const [success,setSuccess]=useState(false);
  const [shake,setShake]=useState(false);
  const redirectTimer=React.useRef(null);
  useEffect(()=>()=>{if(redirectTimer.current)clearTimeout(redirectTimer.current)},[]);
  async function submit(e){
    e.preventDefault();if(busy||success)return;
    setBusy(true);setError('');setShake(false);
    try{
      // Keep the existing real API, username code, JWT, role handling and navigation.
      const answer=await api('/auth/login',{method:'POST',body:{code:code.trim(),password}});
      session.set(answer.token);setSuccess(true);
      const reduceMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      redirectTimer.current=setTimeout(()=>onLogin(answer.user),reduceMotion?100:500);
    }catch(err){
      setError(err.message||'Không thể đăng nhập. Vui lòng thử lại.');setShake(true);
    }finally{setBusy(false)}
  }
  function changeCode(value){setCode(value);setError('');setShake(false)}
  function changePassword(value){setPassword(value);setError('');setShake(false)}
  return <main className="login-page"><div className="login-card"><div className="login-icon"><img src={toanHungLogo} alt="" className="clinic-logo clinic-logo-login"/></div>
    <h1>Quản lý thiết bị y tế</h1><p className="subtle">Phòng khám đa khoa Toàn Hùng</p>
    <form onSubmit={submit} className={'login-form'+(error?' has-error':'')+(shake?' is-shaking':'')} onAnimationEnd={()=>setShake(false)}>
      <div className="login-floating-field">
        <input id="login-employee-code" autoFocus autoComplete="username" value={code}
          onChange={e=>changeCode(e.target.value)} placeholder=" " required aria-invalid={Boolean(error)} aria-describedby={error?'login-error':undefined}/>
        <label htmlFor="login-employee-code">Mã nhân viên</label>
      </div>
      <div className="login-floating-field login-password-field">
        <input id="login-password" type={showPassword?'text':'password'} autoComplete="current-password"
          value={password} onChange={e=>changePassword(e.target.value)} placeholder=" " required
          aria-invalid={Boolean(error)} aria-describedby={error?'login-error':undefined}/>
        <label htmlFor="login-password">Mật khẩu</label>
        <button className="login-eye" type="button" aria-label={showPassword?'Ẩn mật khẩu':'Hiện mật khẩu'}
          aria-controls="login-password" aria-pressed={showPassword} onClick={()=>setShowPassword(v=>!v)}>
          {showPassword?<EyeOff size={19} aria-hidden="true"/>:<Eye size={19} aria-hidden="true"/>}
        </button>
      </div>
      <div className="login-error-space" aria-live="polite">{error&&<div id="login-error" className="login-inline-error" role="alert">{error}</div>}</div>
      <button className={'button-full login-submit'+(success?' is-success':'')} type="submit" disabled={busy||success} aria-busy={busy}>
        {success?<><Check size={19} aria-hidden="true"/> Đăng nhập thành công</>:
          busy?<><LoaderCircle className="login-spinner" size={18} aria-hidden="true"/> Đang xác thực…</>:'Đăng nhập'}
      </button>
    </form></div></main>;
}
function PasswordChange({user,onChanged,onLogout}){
  return <div className="login-page password-change-page"><div className="login-card"><KeyRound size={25}/><h1>Đổi mật khẩu lần đầu</h1>
    <p className="subtle">Vui lòng đặt mật khẩu mới có ít nhất 12 ký tự trước khi tiếp tục.</p>
    <Form className="password-change-form" button="Đổi mật khẩu và tiếp tục" onSubmit={async form=>{
      const b=valueOf(form);if(b.newPassword!==b.confirm)throw new Error('Mật khẩu xác nhận không khớp');
      const result=await api('/auth/change-password',{method:'POST',body:{currentPassword:b.currentPassword,newPassword:b.newPassword}});
      session.set(result.token);onChanged(result.user);
    }}>
      <TextInput label="Mật khẩu hiện tại" name="currentPassword" type="password" required autoComplete="current-password"/>
      <TextInput label="Mật khẩu mới (ít nhất 12 ký tự)" name="newPassword" type="password" minLength={12} required autoComplete="new-password"/>
      <TextInput label="Xác nhận mật khẩu mới" name="confirm" type="password" required autoComplete="new-password"/>
    </Form><button className="button-text" onClick={onLogout}>Đăng xuất</button></div></div>;
}
function Profile({user,onChanged}){
  const [profile,setProfile]=useState(null);
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    let active=true;setLoading(true);setError('');
    api('/profile').then(data=>{if(active)setProfile(data)})
      .catch(e=>{if(active)setError(e.message)})
      .finally(()=>{if(active)setLoading(false)});
    return()=>{active=false};
  },[user.id]);
  return <Page title="Hồ sơ cá nhân">
    {error&&<ErrorText error={error}/>}
    {loading?<p className="muted">Đang tải hồ sơ…</p>:profile&&<div className="profile-layout">
      <section className="panel profile-information" aria-label="Thông tin hồ sơ cá nhân">
        <div className="profile-heading"><Avatar user={user} size="lg"/><div><h2>{profile.fullName}</h2><p>{profile.professionalTitle||roleNames[profile.role]}</p></div></div>
        <dl className="profile-facts">
          <dt>Họ tên</dt><dd>{profile.fullName}</dd>
          <dt>Chức vụ</dt><dd>{roleNames[profile.role]}</dd>
          <dt>Số điện thoại</dt><dd>{profile.phoneNumber||'Chưa cập nhật'}</dd>
          <dt>Email</dt><dd>{profile.email||'Chưa cập nhật'}</dd>
          <dt>CCCD</dt><dd><CccdReveal masked={profile.cccdMasked} endpoint="/profile/cccd"/></dd>
        </dl>
        <h3>Thông tin liên hệ</h3>
        <Form key={`contact-${user.id}`} button="Lưu thông tin liên hệ" className="contact-form" onSubmit={async form=>{
          const b=valueOf(form);
          const phone=(b.phoneNumber||'').trim(),email=(b.email||'').trim();
          if(phone&&!/^\+?[0-9]{8,15}$/.test(phone))throw new Error('Số điện thoại phải có 8–15 chữ số');
          if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('Email không hợp lệ');
          const updated=await api('/profile/contact',{method:'POST',body:{phoneNumber:phone,email}});
          setProfile(updated);
        }}>
          <TextInput label="Số điện thoại" name="phoneNumber" defaultValue={profile.phoneNumber||''} type="tel"
            autoComplete="tel" inputMode="tel" maxLength={20} placeholder="Ví dụ: 0912345678"/>
          <TextInput label="Email" name="email" type="email" defaultValue={profile.email||''}
            autoComplete="email" maxLength={254} placeholder="Ví dụ: nhanvien@example.com"/>
        </Form>
      </section>
      <section className="panel"><h2>Đổi mật khẩu</h2><Form className="password-change-form" onSubmit={async f=>{
        const b=valueOf(f);if(b.newPassword!==b.confirm)throw new Error('Mật khẩu mới không khớp');
        const out=await api('/auth/change-password',{method:'POST',body:{currentPassword:b.currentPassword,newPassword:b.newPassword}});
        session.set(out.token);onChanged(out.user);
      }} button="Đổi mật khẩu">
        <TextInput label="Mật khẩu hiện tại" type="password" name="currentPassword" required autoComplete="current-password"/>
        <TextInput label="Mật khẩu mới" type="password" name="newPassword" required minLength={12} autoComplete="new-password"/>
        <TextInput label="Nhập lại mật khẩu mới" type="password" name="confirm" required minLength={12} autoComplete="new-password"/>
      </Form></section>
    </div>}
  </Page>;
}
function Layout({user,onLogout,onChanged}){
  const [open,setOpen]=useState(false);
  const [collapsed,setCollapsed]=useState(false);
  const [indicator,setIndicator]=useState(null);
  const navListRef=React.useRef(null);
  const brandDescriptionRef=React.useRef(null);
  const [descriptionTravel,setDescriptionTravel]=useState(0);
  const location=useLocation();
  useEffect(()=>setOpen(false),[location.pathname]);
  const allowed=(entry)=>(!entry.roles||entry.roles.includes(user.role))&&(entry.path!=='/reports'||user.role!=='TECHNICIAN'||user.canExportAssigned);
  const visibleMenu=MENU.filter(allowed);
  // Measure real text overflow instead of animating descriptions that already fit.
  React.useLayoutEffect(()=>{
    const viewport=brandDescriptionRef.current;
    if(!viewport)return;
    const measure=()=>{
      const label=viewport.firstElementChild;
      if(!label)return;
      const overflow=Math.max(0,Math.ceil(label.scrollWidth-viewport.clientWidth));
      setDescriptionTravel(previous=>previous===overflow?previous:overflow);
    };
    measure();
    const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(measure):null;
    observer?.observe(viewport);
    if(viewport.firstElementChild)observer?.observe(viewport.firstElementChild);
    window.addEventListener('resize',measure);
    return ()=>{observer?.disconnect();window.removeEventListener('resize',measure)};
  },[collapsed,open]);
  // Follow React Router's *actual* active link. Nothing intercepts navigation.
  React.useLayoutEffect(()=>{
    const list=navListRef.current;
    if(!list)return;
    const sync=()=>{
      const active=list.querySelector('a[aria-current="page"]');
      if(!active){setIndicator(null);return;}
      setIndicator({top:active.offsetTop,height:active.offsetHeight});
    };
    sync();
    const resize=typeof ResizeObserver!=='undefined'?new ResizeObserver(sync):null;
    resize?.observe(list);
    window.addEventListener('resize',sync);
    return ()=>{resize?.disconnect();window.removeEventListener('resize',sync)};
  },[location.pathname,user.role,user.canExportAssigned,collapsed]);
  return <div className={'app-shell'+(collapsed?' sidebar-compact':'')}><header className="mobile-header"><button aria-label="Mở menu" className="icon-button" onClick={()=>setOpen(v=>!v)}><Menu/></button>
    <strong>Toàn Hùng · VTTBYT</strong><span>{user.code}</span></header>
    <aside className={'sidebar'+(open?' sidebar-open':'')} aria-label="Thanh menu">
      <div className="brand">
        <span className="brand-mark"><img src={toanHungLogo} alt="" className="clinic-logo clinic-logo-sidebar"/></span>
        <div className="brand-text"><strong>TOÀN HÙNG</strong>
          <small ref={brandDescriptionRef} className={'brand-description'+(descriptionTravel>1?' is-scrolling':'')}
            title="Quản lý thiết bị & vật tư" tabIndex={descriptionTravel>1?0:undefined}
            style={{'--brand-travel':`${descriptionTravel}px`}}>
            <span className="brand-description-text">Quản lý thiết bị & vật tư</span>
          </small>
        </div>
        <button type="button" className="sidebar-toggle" onClick={()=>setCollapsed(v=>!v)}
          title={collapsed?'Mở rộng thanh menu':'Thu gọn thanh menu'}
          aria-label={collapsed?'Mở rộng thanh menu':'Thu gọn thanh menu'} aria-expanded={!collapsed}>
          {collapsed?<PanelLeftOpen size={17} aria-hidden="true"/>:<PanelLeftClose size={17} aria-hidden="true"/>}
        </button>
      </div>
      <div className="nav-title">NGHIỆP VỤ</div>
      <nav aria-label="Điều hướng chính"><div className="sidebar-nav-list" ref={navListRef}>
        {indicator&&<span className="sidebar-nav-indicator" style={{top:indicator.top,height:indicator.height}} aria-hidden="true"/>}
        {visibleMenu.map(item=>{
          const label=user.role==='CLINIC_STAFF'&&item.path==='/supplies'?'Vật tư y tế':user.role==='CLINIC_STAFF'&&item.path==='/rooms'?'Đồng nghiệp':item.label;
          return <NavLink key={item.path} to={item.path} end={item.path==='/'} title={collapsed?label:undefined}
            aria-label={label} className={({isActive})=>'nav-link'+(isActive?' active':'')}>
            <item.icon size={18} aria-hidden="true"/><span className="nav-link-label">{label}</span>
          </NavLink>;
        })}
      </div></nav>
      <div className="sidebar-bottom"><NavLink to="/profile" title={collapsed?'Hồ sơ cá nhân':undefined} aria-label="Hồ sơ cá nhân" className={({isActive})=>'nav-link'+(isActive?' active':'')}><UserRound size={18} aria-hidden="true"/><span className="nav-link-label">Hồ sơ cá nhân</span></NavLink>
        <button className="nav-link" title={collapsed?'Đăng xuất':undefined} aria-label="Đăng xuất" onClick={onLogout}><LogOut size={18} aria-hidden="true"/><span className="nav-link-label">Đăng xuất</span></button></div>
    </aside>{open&&<button className="nav-overlay" aria-label="Đóng menu" onClick={()=>setOpen(false)}/>}
    <main className="main-content"><div className="account-bar"><Avatar user={user}/><span>{user.professionalTitle ? user.professionalTitle+' ' : ''}{user.fullName}</span><span className="role-text">{roleNames[user.role]}</span></div>
      <Routes>
        <Route path="/" element={<Dashboard user={user}/>}/>
        <Route path="/profile" element={<Profile user={user} onChanged={onChanged}/>}/>
        <Route path="/devices" element={<DevicesPage user={user}/>}/>
        <Route path="/supplies" element={allowed(MENU[2])?<SuppliesPage user={user}/>:<Navigate to="/"/>}/>
        <Route path="/requests" element={allowed(MENU[3])?<RequestsPage user={user}/>:<Navigate to="/"/>}/>
        <Route path="/repairs" element={allowed(MENU[4])?<RepairsPage user={user}/>:<Navigate to="/"/>}/>
        <Route path="/service" element={allowed(MENU[5])?<ServicePage user={user}/>:<Navigate to="/"/>}/>
        <Route path="/usage" element={allowed(MENU[6])?<UsagePage user={user}/>:<Navigate to="/"/>}/>
        <Route path="/rooms" element={allowed(MENU[7])?<RoomsPage user={user}/>:<Navigate to="/"/>}/>
        <Route path="/employees" element={allowed(MENU[8])?<EmployeesPage user={user}/>:<Navigate to="/"/>}/>
        <Route path="/personnel" element={allowed(MENU[9])?<PersonnelPage user={user}/>:<Navigate to="/"/>}/>
        <Route path="/temporary" element={allowed(MENU[10])?<TemporaryPage user={user}/>:<Navigate to="/"/>}/>
        <Route path="/receiving" element={allowed(MENU[11])?<ReceivingPage user={user}/>:<Navigate to="/"/>}/>
        <Route path="/reports" element={allowed(MENU[12])?<ReportsPage user={user}/>:<Navigate to="/"/>}/>
        <Route path="*" element={<Navigate to="/"/>}/>
      </Routes>
    </main>
  </div>;
}
export default function App(){
  const [user,setUser]=useState(null);const [ready,setReady]=useState(!session.get());
  useEffect(()=>{if(session.get())api('/auth/me').then(setUser).catch(()=>session.clear()).finally(()=>setReady(true));},[]);
  const logout=()=>{session.clear();setUser(null)};
  if(!ready)return <main className="login-page">Đang kiểm tra phiên làm việc…</main>;
  if(!user)return <Login onLogin={setUser}/>;
  if(user.mustChangePassword)return <PasswordChange user={user} onChanged={setUser} onLogout={logout}/>;
  return <Layout user={user} onLogout={logout} onChanged={setUser}/>;
}
