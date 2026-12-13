import {BrowserRouter, Route, Routes} from 'react-router'

import Welcome from './pages/welcome'
import Login from './pages/login'
import Signup from './pages/signup'
import Home from './pages/home'
import Verify from './pages/verify'

function App(){
    return(
       <BrowserRouter>
        <Routes>
            <Route path="/" element={<Welcome/>} />
            <Route path="/login" element={<Login/>} />
            <Route path="/signup" element={<Signup/>} />
            <Route path="/home" element={<Home/>} />
            <Route path="/verify" element={<Verify/>} />
        </Routes>
       </BrowserRouter> 
    )
}

export default App