import React from 'react'
import {Route, Routes} from 'react-router-dom'
import Teacher from './pages/Teacher'
import Header from './components/Header'
import Addexam from './pages/Addexam'
const App = () => {
  return (
    <>
    <Header/>
    <Routes>
      <Route path='/' element={<Teacher/>} />
      <Route path='/add' element={<Addexam/>} />
    </Routes>
    </>
  )
}

export default App