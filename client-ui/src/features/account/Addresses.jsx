import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button } from "@mui/material";
import InputField from "../../components/form/InputField";
import { CiEdit, CiTrash } from "react-icons/ci";
import { FaTrashAlt } from "react-icons/fa";
import { fetchMyAddresses, createAddress, updateAddress, deleteAddress, setDefaultAddress } from "../address/addressSlice";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

const Addresses = () => {
  const dispatch = useDispatch();
  const { addresses, loading } = useSelector((state) => state.address);
  const { register, handleSubmit, reset, setValue } = useForm();

  const [open, setOpen] = useState(false);
  const [editData, setEditData] = useState(null);

  useEffect(() => {
    dispatch(fetchMyAddresses());
  }, [dispatch]);

  const handleEdit = (item) => {
    setEditData(item);
    reset({
        fullName: item.fullName,
        phone: item.phone,
        addressLine: item.addressLine,
        city: item.city,
        district: item.district || "",
        ward: item.ward || "",
    });
    setOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa địa chỉ này?")) {
        dispatch(deleteAddress(id))
          .unwrap()
          .then(() => toast.success("Xóa thành công"))
          .catch(err => toast.error(err));
    }
  };

  const handleDefault = (id) => {
    dispatch(setDefaultAddress(id))
        .unwrap()
        .then(() => toast.success("Đã đặt làm mặc định"))
        .catch(err => toast.error(err));
  };

  const handleSave = (data) => {
    const isDefaultValue = editData?.addressId ? editData.isDefault : false;
    const payload = { ...data, isDefault: isDefaultValue };
    
    if (editData?.addressId) {
        dispatch(updateAddress({ id: editData.addressId, data: payload }))
            .unwrap()
            .then(() => { toast.success("Cập nhật thành công"); setOpen(false); })
            .catch(err => toast.error(err));
    } else {
        payload.isDefault = addresses?.length === 0 ? true : false;
        dispatch(createAddress(payload))
            .unwrap()
            .then(() => { toast.success("Thêm thành công"); setOpen(false); })
            .catch(err => toast.error(err));
    }
  };

  const handleOpenAdd = () => {
    setEditData(null);
    reset({
        fullName: "",
        phone: "",
        addressLine: "",
        city: "",
        district: "",
        ward: "",
    });
    setOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold text-(--title-color)">Địa chỉ</h2>

        <button
          className="px-4 py-2 bg-(--main-color) text-white rounded-xl font-medium cursor-pointer"
          onClick={handleOpenAdd}
        >
          + Thêm địa chỉ
        </button>
      </div>

      {/* ADDRESS CARDS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {addresses?.map((item) => (
          <div
            key={item.addressId}
            className="rounded-2xl p-6 shadow"
          >
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-semibold text-lg text-(--title-color)">{item.fullName}</h3>

              <div className="flex items-center gap-3">
                <button
                  className="p-2 hover:bg-gray-100 rounded-full cursor-pointer"
                  onClick={() => handleEdit(item)}
                >
                  <CiEdit className="text-2xl"/>
                </button>

                <button
                  className="p-2 hover:bg-gray-100 rounded-full cursor-pointer"
                  onClick={() => handleDelete(item.addressId)}
                >
                  <FaTrashAlt className="text-xl text-red-500"/>
                </button>
              </div>
            </div>

            <p>{item.phone}</p>
            <p>{item.addressLine}</p>
            <p>
              {item.ward ? item.ward + ", " : ""}{item.district ? item.district + ", " : ""}{item.city}
            </p>

            {/* Default button */}
            {item.isDefault ? (
              <span className="inline-block mt-4 px-3 py-2 font-bold text-xs rounded-full bg-(--main-color)/5 text-(--main-color)">
                Mặc định
              </span>
            ) : (
              <button
                className="mt-4 px-4 py-2 cursor-pointer text-xs font-bold bg-gray-100 hover:bg-gray-300 rounded-full text-gray-600"
                onClick={() => handleDefault(item.addressId)}
              >
                Chọn làm mặc định
              </button>
            )}
          </div>
        ))}
      </div>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <form onSubmit={handleSubmit(handleSave)}>
          <DialogTitle className="font-semibold">{editData ? "Chỉnh sửa địa chỉ" : "Thêm địa chỉ mới"}</DialogTitle>

          <DialogContent className="space-y-3 py-4">
            <InputField
              id="fullName"
              label="Họ và tên"
              type="text"
              register={register}
              errors={{}}
              required={true}
            />

            <InputField
              id="phone"
              label="Số điện thoại"
              type="text"
              register={register}
              errors={{}}
              required={true}
            />

            <InputField
              id="addressLine"
              label="Địa chỉ chi tiết (Số nhà, Đường)"
              type="text"
              register={register}
              errors={{}}
              required={true}
            />

            <div className="grid grid-cols-2 gap-3">
              <InputField
                id="ward"
                label="Phường/Xã"
                type="text"
                register={register}
                errors={{}}
              />

              <InputField
                id="district"
                label="Quận/Huyện"
                type="text"
                register={register}
                errors={{}}
              />
            </div>

            <InputField
              id="city"
              label="Tỉnh/Thành phố"
              type="text"
              register={register}
              errors={{}}
              required={true}
            />
          </DialogContent>

          <DialogActions className="px-4 pb-4">
            <Button variant="outlined" color="error" onClick={() => setOpen(false)}>Hủy</Button>
            <Button
              type="submit"
              variant="contained"
              sx={{ bgcolor: "var(--main-color)" }}
            >
              Lưu
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </div>
  );
};

export default Addresses;
