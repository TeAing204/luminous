import { useForm } from "react-hook-form";
import InputField from "../components/form/InputField";
import PageTitle from "../components/section/PageTitle";
import { Alert, Button, CircularProgress } from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { forgotPassword, clearError, setResetEmail } from "../features/auth/authSlice";
import { useEffect, useState } from "react";
import { MdLock } from "react-icons/md";

const ForgotPassword = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);
  const [successMsg, setSuccessMsg] = useState("");

  // Clear error khi mount
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const onSubmit = async (data) => {
    setSuccessMsg("");
    const result = await dispatch(forgotPassword({ email: data.email }));
    
    if (forgotPassword.fulfilled.match(result)) {
      dispatch(setResetEmail(data.email));
      setSuccessMsg("Mã OTP đã được gửi tới email của bạn!");
      setTimeout(() => {
        navigate("/reset-password");
      }, 1500);
    }
  };

  return (
    <div>
      <div className="px-2 md:px-10 xl:px-30 bg-(--main-color)/5">
        <PageTitle lable2="Quên mật khẩu" />
      </div>
      <div className="w-full max-w-[500px] mx-auto shadow-xl rounded-xl overflow-hidden my-10 md:my-12">
        <p className="w-full bg-(--main-color) h-2"></p>
        <div className="p-10 px-4 md:px-10">
          {/* Icon + Header */}
          <div className="flex flex-col items-center font-roboto gap-3 mb-8">
            <div className="w-16 h-16 rounded-full bg-(--main-color)/10 flex items-center justify-center">
              <MdLock className="text-3xl text-(--main-color)" />
            </div>
            <h1 className="text-2xl font-semibold text-(--main-color)">
              Quên mật khẩu?
            </h1>
            <p className="text-gray-500 text-center text-sm">
              Nhập email đã đăng ký và chúng tôi sẽ gửi mã OTP để đặt lại mật khẩu
            </p>
          </div>

          {/* Error / Success Messages */}
          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => dispatch(clearError())}>
              {error}
            </Alert>
          )}
          {successMsg && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {successMsg}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="flex flex-col gap-4 mb-6">
              <InputField
                register={register}
                errors={errors}
                id="email"
                type="email"
                label="Email"
                required
                placeholder="Nhập email đã đăng ký"
              />
            </div>
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              sx={{ 
                bgcolor: "var(--main-color)", 
                "&:hover": { bgcolor: "var(--main-color)", opacity: 0.9 },
                py: 1.5,
                fontWeight: 600,
              }}
            >
              {loading ? (
                <CircularProgress size={24} sx={{ color: "white" }} />
              ) : (
                "Gửi mã OTP"
              )}
            </Button>
          </form>

          <div className="flex items-center justify-center gap-4 mt-6">
            <Link to="/login" className="text-sm text-(--main-color) font-semibold hover:underline">
              ← Quay lại đăng nhập
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
