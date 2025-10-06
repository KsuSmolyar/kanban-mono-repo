import './App.css'
import { Hello } from './components/Hello'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { AuthTest } from './components/AuthTest'

function App() {


  return (
    <>
     <h1>Канбан-Монорепо 🚀</h1>
     <Hello/>
     <AuthTest/>
     <BrowserRouter>
       <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
       </Routes>
     </BrowserRouter>
    </>
  )
}

export default App
