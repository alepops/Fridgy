import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import HomePage from "./pages/HomePage.jsx";
import Register from "./pages/Register.jsx";
import LogIn from "./pages/LogIn.jsx";
import MyAccount from "./pages/MyAccount.jsx";
import AdminDashBoard from "./pages/AdminDashbord.jsx";
import AddIngredient from "./pages/AddIngredient.jsx";
import AcceptIngredient from "./pages/AcceptIngredient.jsx";


export default function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
            <Route path="/" element={<HomePage/>}/>
            <Route path="/register" element={<Register/>}/>
            <Route path="/login" element={<LogIn/>}/>
            <Route path="/myAccount" element={<MyAccount/>}/>
            <Route path="/admin" element={<AdminDashBoard/>}/>
            <Route path="/addIngredient" element={<AddIngredient/>}/>
            <Route path="/acceptIngredient" element={<AcceptIngredient/>}/>
        </Routes>
      
      </BrowserRouter>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover />
    </>
  );
}
