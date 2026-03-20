import { Route, Routes, useLocation } from 'react-router-dom'
import Footer from './components/Footer'
import Header from './components/Header'
import FaqChatWidget from './components/FaqChatWidget'
import HomePage from './pages/HomePage'
import ProductsPage from './pages/ProductsPage'

function App() {
  const location = useLocation()
  const isHomePage = location.pathname === '/'

  return (
    <>
      <main className={`app-shell${isHomePage ? ' app-shell-home' : ''}`}>
        <div className={`app-stage${isHomePage ? ' app-stage-home' : ''}`}>
          <Header />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/productos" element={<ProductsPage />} />
          </Routes>
          <Footer />
        </div>
      </main>
      <FaqChatWidget />
    </>
  )
}

export default App
