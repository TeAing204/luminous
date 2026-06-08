import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Radio,
  Step,
  StepLabel,
  Stepper,
} from "@mui/material";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import InputField from "../../components/form/InputField";
import SelectForm from "../../components/form/SelectForm";
import { placeOrder, placeGuestOrder, clearOrderError, clearPlaceOrderSuccess } from "../order/orderSlice";
import { clearCart, clearServerCart } from "../cart/cartSlice";
import { fetchMyAddresses } from "../address/addressSlice";

const steps = ["Information", "Shipping", "Payment", "Review"];

const CustomerStepperForm = () => {
  const [activeStep, setActiveStep] = useState(0);
  // ID địa chỉ đã lưu được chọn (null = nhập địa chỉ mới)
  const [selectedAddressId, setSelectedAddressId] = useState(null);

  const prevStep = () => setActiveStep((prev) => prev - 1);
  const nextStep = () => setActiveStep((prev) => prev + 1);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const { loading, error, placeOrderSuccess, currentOrder } = useSelector(state => state.order);
  const { data: cartData, appliedCoupon } = useSelector(state => state.cart);
  const { addresses } = useSelector(state => state.address);

  const {
    register,
    control,
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      paymentMethod: "COD",
    },
  });

  // Auto-fill nếu đã đăng nhập
  useEffect(() => {
    if (isAuthenticated && user) {
      const nameParts = (user.name || "").split(" ");
      const lastName = nameParts.pop() || "";
      const firstName = nameParts.join(" ") || "";
      setValue("firstName", firstName);
      setValue("lastName", lastName);
      setValue("email", user.email || "");
      if (user.phone) {
        setValue("phoneNumber", user.phone);
      }
      dispatch(fetchMyAddresses());
    }
  }, [isAuthenticated, user, setValue, dispatch]);

  // Auto-chọn địa chỉ mặc định + auto-fill form nếu không có địa chỉ đã lưu
  useEffect(() => {
    if (addresses && addresses.length > 0) {
      const defaultAddress = addresses.find(a => a.isDefault) || addresses[0];
      // Tự động chọn địa chỉ mặc định
      setSelectedAddressId(defaultAddress.addressId);
    }
  }, [addresses]);

  // Khi bỏ chọn địa chỉ đã lưu → auto-fill form với địa chỉ được chọn
  useEffect(() => {
    if (selectedAddressId) {
      const addr = addresses?.find(a => a.addressId === selectedAddressId);
      if (addr) {
        setValue("city", addr.city || "");
        setValue("commune", addr.ward || "");
        setValue("street", "");
        setValue("apartment", addr.addressLine || "");
        if (addr.phone) setValue("phoneNumber", addr.phone);
      }
    }
  }, [selectedAddressId, addresses, setValue]);

  // Redirect sau khi đặt hàng thành công
  useEffect(() => {
    if (placeOrderSuccess && currentOrder) {
      if (isAuthenticated) dispatch(clearServerCart());
      dispatch(clearCart());
      navigate("/order-confirmation", { state: { order: currentOrder } });
      dispatch(clearPlaceOrderSuccess());
    }
  }, [placeOrderSuccess, currentOrder, navigate, dispatch, isAuthenticated]);

  // Clear error khi mount
  useEffect(() => {
    dispatch(clearOrderError());
  }, [dispatch]);

  // Xử lý đặt hàng
  const handlePlaceOrder = () => {
    const formData = watch();

    if (isAuthenticated) {
      const payload = {
        // Nếu user chọn địa chỉ đã lưu → gửi addressId, backend ưu tiên dùng
        addressId: selectedAddressId || null,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phoneNumber,
        city: formData.city || "",
        district: formData.commune || "",
        ward: formData.commune || "",
        addressLine: `${formData.apartment || ""}, ${formData.street || ""}`.trim().replace(/^,\s*/, ""),
        paymentMethod: formData.paymentMethod || "COD",
        couponCode: appliedCoupon?.code || "",
        note: formData.note || "",
      };
      dispatch(placeOrder(payload));
    } else {
      // Khách vãng lai → gửi giỏ hàng local kèm theo
      const cartItems = cartData?.items || [];
      if (cartItems.length === 0) return;

      const guestPayload = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phoneNumber,
        city: formData.city || "",
        district: formData.commune || "",
        ward: formData.commune || "",
        addressLine: `${formData.apartment || ""}, ${formData.street || ""}`.trim().replace(/^,\s*/, ""),
        paymentMethod: formData.paymentMethod || "COD",
        couponCode: appliedCoupon?.code || "",
        note: formData.note || "",
        items: cartItems.map(item => ({
          variantId: item.variantId,
          quantity: item.quantity,
        })),
      };
      dispatch(placeGuestOrder(guestPayload));
    }
  };

  return (
    <Box>
      {/* STEP HEADER */}
      <Stepper
        activeStep={activeStep}
        alternativeLabel
        sx={{
          mb: 6,
          "& .MuiStepIcon-root": { fontSize: "42px" },
          "& .Mui-active .MuiStepIcon-root": {
            color: "var(--main-color) !important",
          },
          "& .Mui-completed .MuiStepIcon-root": {
            color: "var(--main-color)",
          },
          "& .MuiStepLabel-label": {
            fontSize: "14px",
            fontWeight: 600,
          },
          "& .MuiStepConnector-line": {
            width: "80%",
            margin: "auto",
          },
        }}
      >
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {/* Hiển thị lỗi API */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => dispatch(clearOrderError())}>
          {error}
        </Alert>
      )}

      {/* Thông báo cần đăng nhập */}
      {!isAuthenticated && activeStep === 0 && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Bạn có thể đặt hàng mà không cần đăng nhập. Tuy nhiên, đăng nhập sẽ giúp bạn theo dõi đơn hàng dễ dàng hơn.
        </Alert>
      )}

      {/* STEP 1 — Thông tin liên lạc */}
      {activeStep === 0 && (
        <Box>
          <h2 className="text-2xl mb-2 font-semibold text-(--title-color)">
            Thông tin khách hàng
          </h2>
          <p className="text-gray-500 mb-6">
            Vui lòng nhập chi tiết liên lạc của bạn
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InputField
              label="Họ"
              id="firstName"
              type="text"
              placeholder="Họ của bạn"
              required={true}
              message="Vui lòng nhập Họ"
              register={register}
              errors={errors}
            />
            <InputField
              label="Tên"
              id="lastName"
              type="text"
              placeholder="Tên của bạn"
              required={true}
              message="Vui lòng nhập Tên"
              register={register}
              errors={errors}
            />
          </div>

          <Box mt={3}>
            <InputField
              label="Địa chỉ email"
              id="email"
              type="email"
              required={true}
              placeholder="Email của bạn"
              message="Vui lòng nhập Email"
              register={register}
              errors={errors}
            />
          </Box>

          <Box mt={3}>
            <InputField
              label="Số điện thoại"
              id="phoneNumber"
              type="text"
              placeholder="Số điện thoại của bạn"
              required={true}
              message="Vui lòng nhập số điện thoại"
              register={register}
              errors={errors}
            />
          </Box>

          <Box mt={5} className="flex justify-end">
            <Button
              size="large"
              variant="contained"
              onClick={nextStep}
              sx={{ textTransform: "none", bgcolor: "var(--main-color)" }}
            >
              Tiếp tục vận chuyển
            </Button>
          </Box>
        </Box>
      )}

      {/* STEP 2 — Địa chỉ vận chuyển */}
      {activeStep === 1 && (
        <Box>
          <h2 className="text-2xl mb-2 font-semibold text-(--title-color)">
            Địa chỉ vận chuyển
          </h2>
          <p className="text-gray-500 mb-6">
            Vui lòng nhập chi tiết địa chỉ giao hàng của bạn
          </p>

          {/* Hiển thị địa chỉ đã lưu nếu user đã đăng nhập */}
          {isAuthenticated && addresses && addresses.length > 0 && (
            <div className="mb-6">
              <p className="font-medium text-(--title-color) mb-3">Địa chỉ đã lưu</p>
              <div className="flex flex-col gap-3">
                {addresses.map(addr => (
                  <div
                    key={addr.addressId}
                    onClick={() => setSelectedAddressId(addr.addressId)}
                    className={`border rounded-lg p-3 cursor-pointer transition-all duration-200 ${
                      selectedAddressId === addr.addressId
                        ? "border-(--main-color) bg-orange-50"
                        : "border-gray-300 hover:border-gray-400"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <Radio
                        checked={selectedAddressId === addr.addressId}
                        onChange={() => setSelectedAddressId(addr.addressId)}
                        size="small"
                        sx={{ "& .MuiSvgIcon-root": { color: "var(--main-color)" }, p: 0, mt: 0.2 }}
                      />
                      <div>
                        <p className="font-medium text-(--title-color)">
                          {addr.fullName}
                          {addr.isDefault && (
                            <span className="ml-2 text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full">
                              Mặc định
                            </span>
                          )}
                        </p>
                        <p className="text-gray-600 text-sm">{addr.phone}</p>
                        <p className="text-gray-500 text-sm">
                          {addr.addressLine}, {addr.ward}, {addr.district}, {addr.city}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Tuỳ chọn nhập địa chỉ mới */}
                <div
                  onClick={() => setSelectedAddressId(null)}
                  className={`border rounded-lg p-3 cursor-pointer transition-all duration-200 ${
                    selectedAddressId === null
                      ? "border-(--main-color) bg-orange-50"
                      : "border-gray-300 hover:border-gray-400"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Radio
                      checked={selectedAddressId === null}
                      onChange={() => setSelectedAddressId(null)}
                      size="small"
                      sx={{ "& .MuiSvgIcon-root": { color: "var(--main-color)" }, p: 0 }}
                    />
                    <span className="font-medium text-(--title-color)">Nhập địa chỉ mới</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Form địa chỉ — chỉ hiện khi chọn "Nhập địa chỉ mới" hoặc guest */}
          {(selectedAddressId === null || !isAuthenticated) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
              <InputField
                label="Tỉnh/Thành phố"
                id="city"
                type="text"
                required={true}
                placeholder="Tỉnh/Thành phố"
                message="Vui lòng nhập Tỉnh/Thành phố"
                register={register}
                errors={errors}
              />
              <InputField
                label="Xã/Phường"
                id="commune"
                type="text"
                required={true}
                placeholder="Xã/Phường"
                message="Vui lòng nhập Xã/Phường"
                register={register}
                errors={errors}
              />
              <InputField
                label="Đường"
                id="street"
                type="text"
                required={true}
                placeholder="Đường"
                message="Vui lòng nhập chi tiết đường"
                register={register}
                errors={errors}
              />
              <InputField
                label="Số nhà"
                id="apartment"
                type="text"
                required={true}
                placeholder="Số nhà"
                message="Vui lòng nhập số nhà"
                register={register}
                errors={errors}
              />
              <div className="col-span-full mb-2">
                <SelectForm control={control} name="country" title="Quốc gia" />
              </div>
            </div>
          )}

          <Box mt={5} className="flex items-center justify-between">
            <Button
              size="large"
              variant="outlined"
              onClick={prevStep}
              sx={{
                textTransform: "none",
                borderColor: "var(--main-color)",
                color: "var(--main-color)",
              }}
            >
              Trở về Thông tin
            </Button>
            <Button
              size="large"
              variant="contained"
              onClick={nextStep}
              sx={{ textTransform: "none", bgcolor: "var(--main-color)" }}
            >
              Tiếp tục thanh toán
            </Button>
          </Box>
        </Box>
      )}

      {/* STEP 3 — Phương thức thanh toán */}
      {activeStep === 2 && (
        <Box>
          <h2 className="text-2xl mb-2 font-semibold text-(--title-color)">
            Phương thức thanh toán
          </h2>
          <p className="text-gray-500 mb-6">Chọn phương thức thanh toán</p>
          <div className="flex flex-col gap-4">
            {/* COD */}
            <div
              className={`border rounded-lg p-3 transition-all duration-300 cursor-pointer ${
                watch("paymentMethod") === "COD" ? "border-(--main-color)" : "border-gray-300"
              }`}
              onClick={() => setValue("paymentMethod", "COD")}
            >
              <FormControlLabel
                control={
                  <Radio
                    checked={watch("paymentMethod") === "COD"}
                    onChange={() => setValue("paymentMethod", "COD")}
                    sx={{ "&.Mui-checked": { color: "var(--main-color)" } }}
                  />
                }
                label={<span className="font-medium text-(--title-color)">Thanh toán khi nhận hàng (COD)</span>}
              />
              {watch("paymentMethod") === "COD" && (
                <div className="mt-4 border-t pt-4 pb-2 border-gray-300 text-gray-600">
                  Bạn sẽ thanh toán bằng tiền mặt khi nhận hàng từ nhân viên giao hàng.
                </div>
              )}
            </div>

            {/* BANK_TRANSFER */}
            <div
              className={`border rounded-lg p-3 transition-all duration-300 cursor-pointer ${
                watch("paymentMethod") === "BANK_TRANSFER" ? "border-(--main-color)" : "border-gray-300"
              }`}
              onClick={() => setValue("paymentMethod", "BANK_TRANSFER")}
            >
              <FormControlLabel
                control={
                  <Radio
                    checked={watch("paymentMethod") === "BANK_TRANSFER"}
                    onChange={() => setValue("paymentMethod", "BANK_TRANSFER")}
                    sx={{ "&.Mui-checked": { color: "var(--main-color)" } }}
                  />
                }
                label={<span className="font-medium text-(--title-color)">Chuyển khoản ngân hàng</span>}
              />
              {watch("paymentMethod") === "BANK_TRANSFER" && (
                <div className="mt-4 border-t pt-4 pb-2 border-gray-300 text-gray-600">
                  Bạn sẽ được cung cấp thông tin chuyển khoản sau khi đặt hàng. Đơn hàng sẽ được xử lý sau khi xác nhận thanh toán.
                </div>
              )}
            </div>

            {/* MOMO */}
            <div
              className={`border rounded-lg p-3 transition-all duration-300 cursor-pointer ${
                watch("paymentMethod") === "MOMO" ? "border-(--main-color)" : "border-gray-300"
              }`}
              onClick={() => setValue("paymentMethod", "MOMO")}
            >
              <FormControlLabel
                control={
                  <Radio
                    checked={watch("paymentMethod") === "MOMO"}
                    onChange={() => setValue("paymentMethod", "MOMO")}
                    sx={{ "&.Mui-checked": { color: "var(--main-color)" } }}
                  />
                }
                label={<span className="font-medium text-(--title-color)">Ví MoMo</span>}
              />
              {watch("paymentMethod") === "MOMO" && (
                <div className="mt-4 border-t pt-4 pb-2 border-gray-300 text-gray-600">
                  Bạn sẽ được chuyển hướng đến MoMo để hoàn tất giao dịch mua hàng một cách an toàn.
                </div>
              )}
            </div>

            {/* VNPAY */}
            <div
              className={`border rounded-lg p-3 transition-all duration-300 cursor-pointer ${
                watch("paymentMethod") === "VNPAY" ? "border-(--main-color)" : "border-gray-300"
              }`}
              onClick={() => setValue("paymentMethod", "VNPAY")}
            >
              <FormControlLabel
                control={
                  <Radio
                    checked={watch("paymentMethod") === "VNPAY"}
                    onChange={() => setValue("paymentMethod", "VNPAY")}
                    sx={{ "&.Mui-checked": { color: "var(--main-color)" } }}
                  />
                }
                label={<span className="font-medium text-(--title-color)">VNPay</span>}
              />
              {watch("paymentMethod") === "VNPAY" && (
                <div className="mt-4 border-t pt-4 pb-2 border-gray-300 text-gray-600">
                  Bạn sẽ được chuyển hướng đến VNPay để hoàn tất giao dịch mua hàng.
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-between mt-6">
            <Button
              variant="outlined"
              onClick={prevStep}
              size="large"
              sx={{ borderColor: "var(--main-color)", color: "var(--main-color)", textTransform: "none" }}
            >
              Trở về vận chuyển
            </Button>
            <Button
              variant="contained"
              size="large"
              onClick={nextStep}
              sx={{ bgcolor: "var(--main-color)", textTransform: "none" }}
            >
              Tổng quan
            </Button>
          </div>
        </Box>
      )}

      {/* STEP 4 — Xem lại & Đặt hàng */}
      {activeStep === 3 && (
        <Box>
          <h2 className="text-2xl mb-2 font-semibold text-(--title-color)">
            Xem lại đơn đặt hàng của bạn
          </h2>
          <p className="text-gray-500 mb-6">
            Vui lòng kiểm tra thông tin trước khi đặt hàng
          </p>

          {/* CONTACT INFO */}
          <div className="border rounded-xl p-4 mb-4 border-gray-300">
            <div className="flex justify-between mb-3">
              <h3 className="font-semibold text-(--title-color) text-lg">Thông tin liên lạc</h3>
              <span className="text-(--main-color) cursor-pointer text-sm font-semibold" onClick={() => setActiveStep(0)}>Sửa</span>
            </div>
            <div className="text-gray-700 space-y-1">
              <p>{watch("firstName")} {watch("lastName")}</p>
              <p>{watch("email")}</p>
              <p>{watch("phoneNumber")}</p>
            </div>
          </div>

          {/* SHIPPING ADDRESS */}
          <div className="border rounded-xl p-4 mb-4 border-gray-300">
            <div className="flex justify-between mb-3">
              <h3 className="font-semibold text-(--title-color) text-lg">Địa chỉ vận chuyển</h3>
              <span className="text-(--main-color) cursor-pointer text-sm font-semibold" onClick={() => setActiveStep(1)}>Sửa</span>
            </div>
            <div className="text-gray-700 space-y-1">
              {/* Hiển thị địa chỉ đã chọn */}
              {selectedAddressId && addresses ? (() => {
                const addr = addresses.find(a => a.addressId === selectedAddressId);
                return addr ? (
                  <>
                    <p className="font-medium">{addr.fullName}</p>
                    <p>{addr.phone}</p>
                    <p>{addr.addressLine}, {addr.ward}, {addr.district}, {addr.city}</p>
                  </>
                ) : null;
              })() : (
                <>
                  <p>{watch("apartment")}, {watch("street")}</p>
                  <p>{watch("commune")}, {watch("city")}</p>
                </>
              )}
            </div>
          </div>

          {/* PAYMENT METHOD */}
          <div className="border rounded-xl p-4 mb-4 border-gray-300">
            <div className="flex justify-between mb-3">
              <h3 className="font-semibold text-(--title-color) text-lg">Phương thức thanh toán</h3>
              <span className="text-(--main-color) cursor-pointer text-sm font-semibold" onClick={() => setActiveStep(2)}>Sửa</span>
            </div>
            <div className="text-gray-700">
              {watch("paymentMethod") === "COD" && <p className="flex items-center gap-2">💵 Thanh toán khi nhận hàng (COD)</p>}
              {watch("paymentMethod") === "BANK_TRANSFER" && <p className="flex items-center gap-2">🏦 Chuyển khoản ngân hàng</p>}
              {watch("paymentMethod") === "MOMO" && <p className="flex items-center gap-2">📱 Ví MoMo</p>}
              {watch("paymentMethod") === "VNPAY" && <p className="flex items-center gap-2">💳 VNPay</p>}
            </div>
          </div>

          {/* TERMS */}
          <FormControlLabel
            control={
              <Checkbox sx={{ color: "var(--main-color)", "&.Mui-checked": { color: "var(--main-color)" } }} />
            }
            label={
              <span>
                Tôi đồng ý với{" "}
                <span className="text-(--main-color)">Điều khoản và Điều kiện</span>{" "}
                và <span className="text-(--main-color)">Chính sách Bảo mật</span>
              </span>
            }
          />

          {/* BUTTONS */}
          <div className="flex justify-between mt-6">
            <Button
              variant="outlined"
              size="large"
              onClick={() => setActiveStep(2)}
              sx={{ borderColor: "var(--main-color)", color: "var(--main-color)", textTransform: "none" }}
            >
              Trở về thanh toán
            </Button>

            <Button
              variant="contained"
              size="large"
              color="success"
              disabled={loading}
              onClick={handlePlaceOrder}
              sx={{ textTransform: "none" }}
            >
              {loading ? (
                <CircularProgress size={24} sx={{ color: "white" }} />
              ) : (
                "Đặt hàng"
              )}
            </Button>
          </div>
        </Box>
      )}
    </Box>
  );
};

export default CustomerStepperForm;
