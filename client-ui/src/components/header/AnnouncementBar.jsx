import { useEffect, useState } from "react";
import GlobalSearchBox from "./GlobalSearchBox";

const messages = [
  "Miễn phí vận chuyển toàn quốc",
  "Giảm giá 50% cho bộ sưu tập Thu Đông",
  "Đăng ký thành viên để nhận ưu đãi đặc biệt",
];

const AnnouncementBar = ({ showMobileSearch }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <div className="overflow-hidden h-10 bg-(--main-color) text-white flex items-center justify-center">
        <div
          className="flex flex-col transition-transform duration-700 ease-in-out"
          style={{
            transform: `translateY(-${index * 2.5}rem)`, // h-10 = 2.5rem
          }}
        >
          {messages.map((msg, i) => (
            <div
              key={i}
              className="h-10 flex items-center justify-center text-sm font-medium"
            >
              {msg}
            </div>
          ))}
        </div>
      </div>
      <div
        className={`
    lg:hidden overflow-hidden transition-all duration-300
    ${
      showMobileSearch
        ? "max-h-20 opacity-100 translate-y-0"
        : "max-h-0 opacity-0 -translate-y-2"
    }
  `}
      >
        <div className="h-[74px] w-full bg-(--cream-color) flex items-center justify-center px-4">
          <GlobalSearchBox isMobile />
        </div>
      </div>
    </>
  );
};

export default AnnouncementBar;
