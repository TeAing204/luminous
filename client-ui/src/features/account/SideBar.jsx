import { BsBoxSeamFill, BsCardText } from "react-icons/bs";
import { CiGift, CiHeart, CiStar } from "react-icons/ci";
import { FaMapMarkerAlt } from "react-icons/fa";
import { FaUser } from "react-icons/fa6";
import { MdHelpOutline } from "react-icons/md";
import { IoLogOutOutline } from "react-icons/io5";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../auth/authSlice";
import { clearCart } from "../cart/cartSlice";
import { useNavigate } from "react-router-dom";

const menuItems = [
  { key: "orders", label: "Đơn hàng", icon: <BsBoxSeamFill /> },
  { key: "wishlist", label: "Yêu thích", icon: <CiHeart /> },
  { key: "reviews", label: "Đánh giá", icon: <CiStar /> },
  { key: "personal", label: "Thông tin cá nhân", icon: <FaUser /> },
  { key: "addresses", label: "Địa chỉ", icon: <FaMapMarkerAlt /> },
  { key: "help", label: "Hỗ trợ", icon: <MdHelpOutline /> },
  { key: "term", label: "Điều khoản và chính sách", icon: <BsCardText /> },
];

const Sidebar = ({ currentTab, setCurrentTab }) => {
  const { user } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await dispatch(logout());
    dispatch(clearCart());
    navigate("/");
  };

  // Lấy chữ cái đầu của tên để hiển thị avatar
  const getInitial = (name) => {
    if (!name) return "?";
    return name.trim().charAt(0).toUpperCase();
  };

  return (
    <div className="bg-white rounded-2xl py-6 h-fit">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-14 h-14 rounded-full bg-(--main-color) text-white flex items-center justify-center text-xl font-bold">
          {getInitial(user?.name)}
        </div>
        <div>
          <p className="font-semibold text-lg text-(--title-color)">{user?.name || "Khách"}</p>
          <p className="text-sm text-gray-500">{user?.email || ""}</p>
        </div>
      </div>

      <nav>
        {menuItems.map((item) => (
          <div
            key={item.key}
            onClick={() => setCurrentTab(item.key)}
            className={`flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer mb-1
              ${currentTab === item.key
                ? "bg-(--main-color) text-white font-medium"
                : "hover:bg-gray-100"}`}
          >
            <div className="flex items-center gap-3">
              <span className="text-lg">{item.icon}</span>
              <span className="font-semibold">{item.label}</span>
            </div>
          </div>
        ))}

        {/* Nút Đăng xuất riêng */}
        <div
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer mb-1 hover:bg-red-50 text-red-500"
        >
          <span className="text-lg"><IoLogOutOutline /></span>
          <span className="font-semibold">Đăng xuất</span>
        </div>
      </nav>
    </div>
  );
};

export default Sidebar;
