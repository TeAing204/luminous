import { useForm } from "react-hook-form";
import InputField from "../components/form/InputField";
import PageTitle from "../components/section/PageTitle";
import { Alert, Button, Checkbox, CircularProgress, FormControlLabel } from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { register as registerUser, clearError, setVerificationEmail } from "../features/auth/authSlice";
import { useEffect, useState } from "react";
import GoogleAuthButton from "../components/auth/GoogleAuthButton";

const Register = () => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);
  const [agreed, setAgreed] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Nếu đã đăng nhập → redirect
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Clear error khi mount
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const password = watch("password");

  const onSubmit = async (data) => {
    if (!agreed) return;

    // Kiểm tra mật khẩu khớp
    if (data.password !== data.confirmPassword) {
      return;
    }

    const result = await dispatch(registerUser({
      name: data.username,
      email: data.email,
      password: data.password,
      phone: data.phone || "",
    }));

    if (registerUser.fulfilled.match(result)) {
      // Lưu email để dùng ở trang verify OTP
      dispatch(setVerificationEmail(data.email));
      navigate("/verify-otp");
    }
  };


  return (
    <div>
      <div className="px-2 md:px-10 xl:px-30 bg-(--main-color)/5">
        <PageTitle lable2="Đăng ký" />
      </div>
      <div className="w-full max-w-[600px] mx-auto shadow-xl rounded-xl overflow-hidden my-10 md:my-12">
        <p className="w-full bg-(--main-color) h-2"></p>
        <div className="p-10 px-4 md:px-10">
          <div className="flex flex-col items-center font-roboto gap-2 mb-6">
            <h1 className="text-3xl font-semibold text-(--main-color)">
              Đăng ký tài khoản
            </h1>
            <p className="text-gray-500">
              Đăng ký để bắt đầu mua sắm và tận hưởng ưu đãi độc quyền
            </p>
          </div>

          {/* Hiển thị lỗi từ API */}
          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => dispatch(clearError())}>
              {error}
            </Alert>
          )}

          {/* Hiển thị thông báo thành công */}
          {successMsg && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {successMsg}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="flex flex-col gap-4">
              <InputField
              register={register}
              errors={errors}
              id="username"
              type="text"
              label="Họ và tên"
              required
              placeholder="Nguyễn Văn A"
            />
            <InputField
              register={register}
              errors={errors}
              id="email"
              type="email"
              label="Email"
              required
              placeholder="email@example.com"
            />
            <InputField
              register={register}
              errors={errors}
              id="phone"
              type="text"
              label="Số điện thoại (không bắt buộc)"
              placeholder="0909 000 000"
            />
            <InputField
              register={register}
              errors={errors}
              id="password"
              type="password"
              label="Mật khẩu"
              required
              placeholder="Nhập mật khẩu của bạn."
              min={6}
            />
            <InputField
              register={register}
              errors={errors}
              id="confirmPassword"
              type="password"
              label="Xác nhận mật khẩu"
              required
              placeholder="Nhập lại mật khẩu của bạn."
              min={6}
              validate={(value) => value === password || "Mật khẩu xác nhận không khớp"}
            />
          </div>
          <div className="flex items-center mb-4 mt-2">
            <FormControlLabel
              className="text-gray-600 text-sm" sx={{mr: 0}}
              control={
                <Checkbox 
                  color="secondary" 
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                />
              }
            />
            <p className="text-sm text-gray-600">
              Tôi đồng ý với <Link className="text-(--main-color) font-semibold">Điều khoản dịch vụ</Link> và <Link className="text-(--main-color) font-semibold">Chính sách bảo mật</Link>
            </p>
          </div>
          <div className="flex flex-col gap-4">
            <Button
              type="submit"
              className="w-full"
              variant="contained"
              size="large"
              disabled={loading || !agreed}
              sx={{ bgcolor: "var(--main-color)", "&:hover": { bgcolor: "var(--main-color)", opacity: 0.9 } }}
            >
              {loading ? (
                <CircularProgress size={24} sx={{ color: "white" }} />
              ) : (
                "Đăng ký"
              )}
            </Button>

            {/* Divider */}
            <div className="flex items-center gap-3 my-1">
              <div className="flex-grow h-px bg-gray-200"></div>
              <span className="text-xs text-gray-400 font-medium">hoặc</span>
              <div className="flex-grow h-px bg-gray-200"></div>
            </div>

            {/* Google Sign Up */}
            <GoogleAuthButton text="signup_with" />
          </div>
          </form>
          <div className="flex items-center justify-center gap-4 mt-4">
            <p className="text-sm text-gray-500">Bạn đã có tài khoản?</p>
            <Link to="/login" className="font-semibold text-(--main-color)">
              Đăng nhập
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
