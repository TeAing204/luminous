import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import PageTitle from "../components/section/PageTitle";
import Orders from "../features/account/Orders";
import Wishlist from "../features/account/Wishlist";
import MyReviews from "../features/account/MyReviews";
import PersonalInfo from "../features/account/PersonalInfo";
import Addresses from "../features/account/Addresses";
import Sidebar from "../features/account/SideBar";
import Support from "../features/account/Support";


const Account = () => {
  const location = useLocation();
  const [currentTab, setCurrentTab] = useState(location.state?.tab || "orders");
  const [openSidebar, setOpenSidebar] = useState(false);
  
  const { isAuthenticated, initialized } = useSelector(state => state.auth);
  const navigate = useNavigate();

  // Redirect về login nếu chưa đăng nhập (chờ initialized để tránh flash)
  useEffect(() => {
    if (initialized && !isAuthenticated) {
      navigate("/login", { replace: true });
    }
  }, [initialized, isAuthenticated, navigate]);

  useEffect(() => {
    if (location.state?.tab) {
      setCurrentTab(location.state.tab);
    }
  }, [location.state]);

  // Hiển thị loading khi đang kiểm tra session
  if (!initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-(--main-color)"></div>
      </div>
    );
  }

  // Nếu chưa đăng nhập → không render (useEffect sẽ redirect)
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen">
      <div className="px-2 md:px-10 xl:px-30 bg-(--main-color)/5">
        <PageTitle lable2="Tài khoản" />
      </div>

      <div className="px-2 md:px-10 xl:px-30 grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8 my-10">
        {/* SIDEBAR */}
        {/* Toggle button on mobile */}
      <button
        className="lg:hidden px-4 py-2 bg-purple-800 text-white rounded-xl mb-3"
        onClick={() => setOpenSidebar(!openSidebar)}
      >
        Menu
      </button>

      {/* Sidebar mobile (slide down) */}
      <div
        className={`
          lg:block overflow-hidden transition-all duration-300
          ${openSidebar ? "max-h-[700px]" : "max-h-0 lg:max-h-none"}
        `}
      >
        <Sidebar currentTab={currentTab} setCurrentTab={setCurrentTab} />
      </div>

        {/* RIGHT CONTENT */}
        <div className="bg-white rounded-2xl p-6">
          {currentTab === "orders" && <Orders />}
          {currentTab === "wishlist" && <Wishlist />}
          {currentTab === "reviews" && <MyReviews />}
          {currentTab === "personal" && <PersonalInfo />}
          {currentTab === "addresses" && <Addresses />}
          {currentTab === "help" && <Support />}
        </div>
      </div>
    </div>
  );
};

export default Account;
