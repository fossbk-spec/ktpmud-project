import React from 'react';
import { Link } from 'react-router-dom';
import { useLoad, ErrorText, Page, Spinner } from '../components/UI';
import { number, roleNames } from '../api';
import { DASHBOARD_METRICS, dashboardMetricTone } from './dashboardTones';

export default function Dashboard({user}) {
  // Giữ nguyên API, các giá trị và phạm vi phân quyền do backend trả về.
  const {data,loading,error} = useLoad({overview:'/reports/overview'});
  return <Page title="Tổng quan" description={`Xin chào ${user.professionalTitle?user.professionalTitle+' ':''}${user.fullName}. Phạm vi xem: ${roleNames[user.role]}.`}>
    <ErrorText error={error}/>
    {loading?<Spinner/>:
      <div className="stats-grid dashboard-overview">
        {DASHBOARD_METRICS.map(({key,label}) => {
          const value=data.overview?.[key];
          return <div className="stat" data-tone={dashboardMetricTone(key,value)} key={key}>
            <div className="stat-label">{label}</div>
            <div className="stat-value">{number(value)}</div>
          </div>;
        })}
      </div>}
    <div className="panel start-hint"><h2>Truy cập nhanh</h2><div className="quick-links"><Link to="/devices">Danh mục thiết bị</Link><Link to="/repairs">Theo dõi báo hỏng</Link>
    {user.role!=='ACCOUNTANT'&&user.role!=='TECHNICIAN'&&<Link to="/requests">Yêu cầu vật tư</Link>}
    {['DIRECTOR','VTTB_HEAD','VTTB_STAFF'].includes(user.role)&&<Link to="/reports">Xuất báo cáo</Link>}</div>
    </div>
  </Page>;
}
