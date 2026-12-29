
import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import Hero from "./pages/Hero.jsx";
import CustomBooking from "./pages/CustomBooking.jsx";
import SubCategories from "./pages/SubCategories.jsx";
import MaterialPreview from "./pages/MaterialPreview.jsx";
import QuotationCart from "./pages/QuotationCart.jsx";
import BookingFormRequest from "./pages/BookingFormRequest.jsx";
import PackageDetails from "./pages/PackageDetails.jsx";
import MyBookings from "./pages/MyBookings.jsx";
import LoginSignup from "./pages/LoginSignup";
import Notifications from "./pages/Notifications.jsx";
// import MyReviews from "./pages/MyReviews.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Hero />} />

        <Route path="/custom-booking" element={<CustomBooking />} />

        <Route
          path="/custom-booking/:category"
          element={<SubCategories />}
        />

        <Route
          path="/custom-booking/:category/:productId"
          element={<MaterialPreview />}
        />

        <Route path="/quotation-cart" element={<QuotationCart />} />

        <Route
          path="/booking-form-request"
          element={<BookingFormRequest />}
        />

        <Route
          path="/packages/:packageId"
          element={<PackageDetails />}
        />

        <Route path="/login" element={<LoginSignup />} />

        <Route path="/my-bookings" element={<MyBookings />} />

        <Route path="/notifications" element={<Notifications />} />
        {/* <Route path="/my-reviews" element={<MyReviews />} /> */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
