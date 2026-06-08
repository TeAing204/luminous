import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import InputField from "../../components/form/InputField";
import { Button, FormControl, FormControlLabel, Radio, RadioGroup } from "@mui/material";
import { fetchMyProfile, updateProfile } from "../profile/profileSlice";
import toast from "react-hot-toast";

const radioStyle = {
  "&.Mui-checked": { color: "var(--main-color)" },
};

const PersonalInfo = () => {
  const dispatch = useDispatch();
  const { data: profile, loading } = useSelector((state) => state.profile);

  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  useEffect(() => {
    dispatch(fetchMyProfile());
  }, [dispatch]);

  useEffect(() => {
    if (profile) {
      reset({
        name: profile.name || "",
        email: profile.email || "",
        phone: profile.phone || "",
        birthday: profile.birthday || "",
        gender: profile.gender || "other",
      });
    }
  }, [profile, reset]);

  const onSubmit = async (data) => {
    try {
      const action = await dispatch(updateProfile(data)).unwrap();
      toast.success("Cập nhật thông tin cá nhân thành công");
    } catch (error) {
      toast.error(error || "Có lỗi xảy ra khi cập nhật");
    }
  };

  if (loading && !profile) {
    return <div>Đang tải...</div>;
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <h1 className="text-2xl text-(--title-color) font-semibold">
        Thông tin cá nhân
      </h1>
      <div className="shadow my-6 p-5 rounded-xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <InputField
            register={register}
            errors={errors}
            label="Họ và tên"
            placeholder="Nguyễn Văn A"
            required
            type="text"
            id="name"
          />
          <InputField
            register={register}
            errors={errors}
            label="Email"
            placeholder="vana@gmail.com"
            required
            type="email"
            id="email"
            disabled={true}
          />
          <InputField
            register={register}
            errors={errors}
            label="Số điện thoại"
            placeholder="0987654321"
            required
            type="text"
            id="phone"
          />
          <InputField
            register={register}
            errors={errors}
            label="Ngày sinh"
            required
            type="date"
            id="birthday"
          />
          <FormControl>
            <label className="text-(--title-color) font-semibold text-sm">Giới tính</label>
            <RadioGroup
              row
              name="gender"
              defaultValue={profile?.gender || "other"}
            >
              <FormControlLabel value="male" control={<Radio sx={radioStyle} {...register("gender")} />} label="Nam" />
              <FormControlLabel value="female" control={<Radio sx={radioStyle} {...register("gender")} />} label="Nữ" />
              <FormControlLabel value="other" control={<Radio sx={radioStyle} {...register("gender")} />} label="Khác" />
            </RadioGroup>
          </FormControl>
        </div>
        <div className="flex justify-end mt-2">
          <Button type="submit" disabled={loading} variant="outlined" sx={{color: 'var(--main-color)', borderColor: 'var(--main-color)'}}>Lưu thay đổi</Button>
        </div>
      </div>
    </form>
  )
}

export default PersonalInfo