/**
 * Shared Google OAuth button dùng cho cả SignIn và Register.
 *
 * Dùng useGoogleLogin với flow='implicit' + gọi thêm tokeninfo
 * để lấy ID token → gửi về backend.
 *
 * NOTE: Dùng <GoogleLogin> component từ @react-oauth/google là đủ và đúng nhất.
 * Warning "initialized multiple times" là bug nội tại của thư viện, không ảnh hưởng chức năng.
 * Component này centralize button để tránh code lặp giữa các trang.
 */
import { GoogleLogin } from "@react-oauth/google";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { googleLogin } from "../../features/auth/authSlice";
import { syncLocalCartToServer } from "../../features/cart/cartSlice";
import toast from "react-hot-toast";

/**
 * @param {string}   text      - "signin_with" | "signup_with" | "continue_with"
 * @param {function} onSuccess - callback sau khi đăng nhập Google thành công (optional)
 */
const GoogleAuthButton = ({ text = "signin_with", onSuccess }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleCredential = async (credentialResponse) => {
    const result = await dispatch(
      googleLogin({ credential: credentialResponse.credential })
    );

    if (googleLogin.fulfilled.match(result)) {
      dispatch(syncLocalCartToServer());
      if (onSuccess) {
        onSuccess(result.payload);
      } else {
        navigate("/", { replace: true });
      }
    } else {
      toast.error(result.payload || "Đăng nhập Google thất bại. Vui lòng thử lại.");
    }
  };

  const handleError = () => {
    toast.error("Không thể kết nối tài khoản Google. Vui lòng thử lại.");
  };

  return (
    <div className="flex justify-center w-full">
      <GoogleLogin
        onSuccess={handleCredential}
        onError={handleError}
        size="large"
        width="100%"
        text={text}
        shape="rectangular"
        logo_alignment="center"
      />
    </div>
  );
};

export default GoogleAuthButton;
