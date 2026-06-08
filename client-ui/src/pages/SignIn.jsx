import { useForm } from "react-hook-form";
import InputField from "../components/form/InputField";
import PageTitle from "../components/section/PageTitle";
import { Alert, Button, Checkbox, CircularProgress, FormControlLabel } from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { login, clearError, setVerificationEmail } from "../features/auth/authSlice";
import { syncLocalCartToServer } from "../features/cart/cartSlice";
import { useEffect, useState } from "react";
import GoogleAuthButton from "../components/auth/GoogleAuthButton";

const SignIn = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);
  const [rememberMe, setRememberMe] = useState(false);

  // Nếu đã đăng nhập → redirect về trang chủ
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Clear error khi mount
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const onSubmit = async (data) => {
    const result = await dispatch(login({
      email: data.email,
      password: data.password,
      rememberMe,
    }));

    if (login.fulfilled.match(result)) {
      dispatch(syncLocalCartToServer());
      navigate("/", { replace: true });
    } else if (result.payload && result.payload.includes("chưa được xác minh")) {
      dispatch(setVerificationEmail(data.email));
      navigate("/verify-otp", { replace: true });
    }
  };

  return (
    <div>
      <div className="px-2 md:px-10 xl:px-30 bg-(--main-color)/5">
        <PageTitle lable2="Đăng nhập" />
      </div>
      <div className="w-full max-w-[600px] mx-auto shadow-xl rounded-xl overflow-hidden my-10 md:my-12">
        <p className="w-full bg-(--main-color) h-2"></p>
        <div className="p-10 px-4 md:px-10">
          <div className="flex flex-col items-center font-roboto gap-2 mb-6">
            <h1 className="text-3xl font-semibold text-(--main-color)">
              Đăng nhập
            </h1>
            <p className="text-gray-500">
              Chào mừng trở lại! Vui lòng đăng nhập
            </p>
          </div>

          {/* Hiển thị lỗi từ API */}
          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => dispatch(clearError())}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="flex flex-col gap-4">
              <InputField
                register={register}
                errors={errors}
                id="email"
                type="email"
                label="Email"
                required
                placeholder="Nhập email của bạn."
              />
              <InputField
                register={register}
                errors={errors}
                id="password"
                type="password"
                label="Mật khẩu"
                required
                placeholder="Nhập mật khẩu của bạn."
              />
            </div>
            <div className="flex justify-between items-center mb-4">
              <FormControlLabel
                className="text-gray-600 text-sm"
                control={
                  <Checkbox
                    color="secondary"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                }
                label="Ghi nhớ trong 30 ngày"
              />
              <Link to="/forgot-password" className="text-(--main-color) text-sm font-semibold">
                Quên mật khẩu?
              </Link>
            </div>
            <div className="flex flex-col gap-4">
              <Button
                type="submit"
                className="w-full"
                variant="contained"
                size="large"
                disabled={loading}
                sx={{ bgcolor: "var(--main-color)", "&:hover": { bgcolor: "var(--main-color)", opacity: 0.9 } }}
              >
                {loading ? (
                  <CircularProgress size={24} sx={{ color: "white" }} />
                ) : (
                  "Đăng nhập"
                )}
              </Button>

              {/* Divider */}
              <div className="flex items-center gap-3 my-1">
                <div className="flex-grow h-px bg-gray-200"></div>
                <span className="text-xs text-gray-400 font-medium">hoặc</span>
                <div className="flex-grow h-px bg-gray-200"></div>
              </div>

              {/* Google Login */}
              <GoogleAuthButton text="signin_with" />
            </div>
          </form>

          <div className="flex items-center justify-center gap-4 mt-4">
            <p className="text-sm text-gray-500">Bạn chưa có tài khoản?</p>
            <Link to="/register" className="font-semibold text-(--main-color)">
              Đăng ký
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignIn;
