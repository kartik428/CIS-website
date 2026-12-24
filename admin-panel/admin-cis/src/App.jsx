
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./ComponentsMain/ProtectedRoute";
import AdminLayout from "./pages/AdminLayout";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ModulePage from "./pages/ModulePage";
import Packages from "./pages/Packages";
import Categories from "./pages/Categories";
import Subcategories from "./pages/Subcategories";
import Products from "./pages/Products";
import Brands from "./pages/Brands";
import Bookings from "./pages/Booking";
import Enquiry from "./pages/Enquiry";
import Settings from "./pages/Settings";
import UsersAndAdmins from "./pages/UsersAndAdmins";
import Finance from "./pages/Finance";

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="packages" element={<Packages/>} />
              <Route path="categories" element={<Categories />} />
              <Route path="subcategories" element={<Subcategories />} />
              <Route path="products" element={<Products />} />
              <Route path="brands" element={<Brands />} />
              <Route path="bookings" element={<Bookings />} />
              <Route path="enquiries" element={<Enquiry />} />
              <Route path="settings" element={<Settings />} />
              <Route path="users" element={<UsersAndAdmins />} />
              <Route path="finance" element={<Finance />} />

              <Route path="services" element={<ModulePage />} />
              <Route path="gallery" element={<ModulePage />} />
              <Route path="enquiries" element={<ModulePage />} />
              <Route path="content" element={<ModulePage />} />
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
