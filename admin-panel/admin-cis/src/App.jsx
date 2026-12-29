
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";

import ProtectedRoute from "./ComponentsMain/ProtectedRoute";
import PermissionRoute from "./ComponentsMain/PermissionRoute";
import AdminLayout from "./pages/AdminLayout";

// Pages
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
import Employees from "./pages/Employees";
import Roles from "./pages/Roles";
import PaymentHistory from "./pages/PaymentHistory";
import BookingDetails from "./pages/BookingDetails";
import Reviews from "./pages/Reviews";
import LeaveManagement from "./pages/LeaveManagement";
import MyLeaves from "./pages/MyLeaves";
import MyProfile from "./pages/MyProfile";

// Super Admin only route
const SuperAdminRoute = () => {
  const { admin } = useAuth();

  if (!admin?.isSuperAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Login */}
          <Route path="/login" element={<Login />} />

          {/* Authentication required */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<AdminLayout />}>

              {/* Dashboard */}
              <Route index element={<Dashboard />} />

              {/* My Profile - Available to every authenticated admin */}
              <Route path="profile" element={<MyProfile />} />

              {/* Management */}
              <Route element={<PermissionRoute permission="packages.view" />}>
                <Route path="packages" element={<Packages />} />
              </Route>

              <Route element={<PermissionRoute permission="categories.view" />}>
                <Route path="categories" element={<Categories />} />
              </Route>

              <Route element={<PermissionRoute permission="subcategories.view" />}>
                <Route path="subcategories" element={<Subcategories />} />
              </Route>

              <Route element={<PermissionRoute permission="products.view" />}>
                <Route path="products" element={<Products />} />
              </Route>

              <Route element={<PermissionRoute permission="brands.view" />}>
                <Route path="brands" element={<Brands />} />
              </Route>

              {/* Operations */}
              <Route element={<PermissionRoute permission="bookings.view" />}>
                <Route path="bookings" element={<Bookings />} />
                <Route path="bookings/:id" element={<BookingDetails />} />
              </Route>
              <Route element={<PermissionRoute permission="enquiries.view" />}>
                <Route path="enquiries" element={<Enquiry />} />
              </Route>

              {/* Finance */}
              <Route element={<PermissionRoute permission="finance.view" />}>
                <Route path="finance" element={<Finance />} />
                <Route path="finance/payments" element={<PaymentHistory />} />
              </Route>

              {/* Reviews */}
              <Route element={<PermissionRoute permission="reviews.view" />}>
                <Route path="reviews" element={<Reviews />} />
              </Route>

              {/* Users */}
              <Route element={<PermissionRoute permission="users.view" />}>
                <Route path="users" element={<UsersAndAdmins />} />
              </Route>

              {/* Super Admin Only */}
              <Route element={<SuperAdminRoute />}>
                <Route path="employees" element={<Employees />} />
                <Route path="roles" element={<Roles />} />
              </Route>

              {/* Leave Management */}
              <Route element={<PermissionRoute permission="leaves.view" />}>
                <Route path="leaves" element={<LeaveManagement />} />
                <Route
                  path="leaves/my-leaves"
                  element={<MyLeaves />}
                />
              </Route>

              {/* Settings */}
              <Route element={<PermissionRoute permission="settings.view" />}>
                <Route path="settings" element={<Settings />} />
              </Route>

              {/* Other Modules */}
              <Route element={<PermissionRoute permission="services.view" />}>
                <Route path="services" element={<ModulePage />} />
              </Route>

              <Route element={<PermissionRoute permission="gallery.view" />}>
                <Route path="gallery" element={<ModulePage />} />
              </Route>

              <Route element={<PermissionRoute permission="content.view" />}>
                <Route path="content" element={<ModulePage />} />
              </Route>

            </Route>
          </Route>

          {/* Default Routes */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
