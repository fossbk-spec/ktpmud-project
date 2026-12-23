import Header from './Header'
import Footer from './Footer'
import '../App.css'
import '../pages.css'

export default function Layout({ children, onBooked }) {
  return <div className="page"><Header onBooked={onBooked} />{children}<Footer /></div>
}
