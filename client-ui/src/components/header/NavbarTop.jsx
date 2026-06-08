import { FaPhoneAlt } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { MdLocalShipping } from "react-icons/md";

import { email, phoneNumber } from "../../utils/data";
import { Link } from "react-router-dom";
const NavbarTop = () => {
  return (
    <div className='w-full h-[38px] bg-(--cream-color) hidden lg:block'>
        <div className="flex items-center justify-between h-full text-sm font-roboto">
          <div className="flex items-center gap-x-6">
            <div className="flex items-center gap-x-1">
              <span className="mr-1"><FaPhoneAlt size="16px"/></span>
              <span>Điện thoại hỗ trợ: </span>
              <span className="text-(--main-color">{phoneNumber}</span>
            </div>
            <div className="flex items-center gap-x-1">
              <span className="mr-1"><MdEmail size="16px"/></span>
              <span>Email: </span>
              <span className="text-(--main-color)">{email}</span>
            </div>
          </div>
          <div className="flex items-center">
            <Link to="#" className="text-(--main-color) flex items-center gap-x-1">
              <MdLocalShipping size="16px"/>
              Theo dõi đơn hàng
            </Link>
          </div>
        </div>
    </div>
  )
}

export default NavbarTop