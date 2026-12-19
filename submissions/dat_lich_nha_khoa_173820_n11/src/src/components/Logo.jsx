import { IMG } from '../images'

export default function Logo({ light }) {
  return (
    <div className={`logo ${light ? 'logo--light' : ''}`}>
      <img src={IMG.logo} alt="" />
      <div><b>NHA KHOA</b><span>NGỌC DIỆU</span></div>
    </div>
  )
}
