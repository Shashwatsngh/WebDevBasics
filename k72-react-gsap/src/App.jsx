import React from 'react'
import { Link, Links, Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Agence from './pages/Agence'
import Projects from './pages/Projects'
const App = () => {
  return (
    <div className="text-white bg-black h-screen w-screen">
      {/* <Link className='hover:text-gray-400 p-4 text-gray-300' to="/">Home</Link>
      <Link className='hover:text-gray-400 p-4 text-gray-300' to="/agence">Agence</Link>
      <Link className='hover:text-gray-400 p-4 text-gray-300' to="/projects">Projects</Link> */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/agence" element={<Agence />} />
        <Route path="/projects" element={<Projects />} />
      </Routes>
    </div>
  );
}

export default App