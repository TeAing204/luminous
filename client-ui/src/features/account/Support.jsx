import { useDispatch, useSelector } from "react-redux";
import { toggleWidget } from "../chat/chatSlice";
import { IoChatbubblesOutline, IoCallOutline } from "react-icons/io5";
import { SiZalo } from "react-icons/si";
import { FaFacebookMessenger } from "react-icons/fa";
import { MdEmail, MdAccessTime, MdCheckCircleOutline } from "react-icons/md";

// ── Cấu hình kênh liên hệ ─────────────────────────────────────
// Anh/chị thay các link/số dưới đây thành thông tin thật của shop
const CONTACT_CONFIG = {
  zalo: {
    phone: "0909123456",          // Số Zalo
    link: "https://zalo.me/0909123456",
  },
  messenger: {
    pageId: "luminouscosmetics",  // Facebook Page username
    link: "https://m.me/luminouscosmetics",
  },
  email: "support@luminous.vn",
  phone: "0909 123 456",
  workingHours: "8:00 – 22:00 hàng ngày",
};

const channels = [
  {
    id: "zalo",
    name: "Zalo",
    desc: "Nhắn tin qua Zalo",
    sub: "Phản hồi trong vài phút",
    icon: <SiZalo size={28} />,
    color: "#0068FF",
    bg: "#EBF3FF",
    href: CONTACT_CONFIG.zalo.link,
    external: true,
  },
  {
    id: "messenger",
    name: "Messenger",
    desc: "Chat qua Facebook Messenger",
    sub: "Phản hồi trong vài phút",
    icon: <FaFacebookMessenger size={28} />,
    color: "#0099FF",
    bg: "#E7F3FF",
    href: CONTACT_CONFIG.messenger.link,
    external: true,
  },
  {
    id: "livechat",
    name: "Chat trực tiếp",
    desc: "Nhắn tin với nhân viên hỗ trợ",
    sub: "Hoạt động " + CONTACT_CONFIG.workingHours,
    icon: <IoChatbubblesOutline size={28} />,
    color: "#9C27B0",
    bg: "#F3E5F5",
    href: null,       // Xử lý nội bộ
    external: false,
  },
];

const faqs = [
  {
    q: "Tôi có thể đổi / trả hàng không?",
    a: "Luminous hỗ trợ đổi trả trong 7 ngày kể từ ngày nhận hàng với sản phẩm còn nguyên vẹn, chưa qua sử dụng và còn tem nhãn.",
  },
  {
    q: "Thời gian giao hàng mất bao lâu?",
    a: "Nội thành TP.HCM & Hà Nội: 1–2 ngày. Các tỉnh thành khác: 2–5 ngày làm việc.",
  },
  {
    q: "Sản phẩm có xuất xứ từ đâu?",
    a: "Tất cả sản phẩm được nhập khẩu chính hãng và có đầy đủ chứng từ kiểm định chất lượng.",
  },
  {
    q: "Tôi quên mật khẩu, phải làm gì?",
    a: "Vào trang đăng nhập → chọn 'Quên mật khẩu' → nhập email đăng ký → làm theo hướng dẫn trong email.",
  },
];

export default function Support() {
  const dispatch = useDispatch();
  const { isOpen } = useSelector((state) => state.chat);

  const handleChannel = (ch) => {
    if (ch.id === "livechat") {
      dispatch(toggleWidget());
      // Scroll xuống dưới nếu widget đang đóng
      if (!isOpen) {
        setTimeout(() => {
          window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
        }, 100);
      }
    } else {
      window.open(ch.href, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-(--title-color) mb-1">Hỗ trợ khách hàng</h2>
        <p className="text-gray-500 text-sm">
          Chúng tôi luôn sẵn sàng hỗ trợ bạn. Chọn kênh liên hệ phù hợp nhất.
        </p>
      </div>

      {/* Thông tin nhanh */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
          <IoCallOutline size={22} className="text-(--main-color) shrink-0" />
          <div>
            <p className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold">Hotline</p>
            <p className="font-bold text-sm text-(--title-color)">{CONTACT_CONFIG.phone}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
          <MdEmail size={22} className="text-(--main-color) shrink-0" />
          <div>
            <p className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold">Email</p>
            <p className="font-bold text-sm text-(--title-color)">{CONTACT_CONFIG.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
          <MdAccessTime size={22} className="text-(--main-color) shrink-0" />
          <div>
            <p className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold">Giờ hoạt động</p>
            <p className="font-bold text-sm text-(--title-color)">{CONTACT_CONFIG.workingHours}</p>
          </div>
        </div>
      </div>

      {/* Kênh liên hệ */}
      <div>
        <h3 className="font-bold text-(--title-color) mb-3">Chọn kênh liên hệ</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {channels.map((ch) => (
            <button
              key={ch.id}
              onClick={() => handleChannel(ch)}
              className="group flex flex-col items-center gap-3 p-6 rounded-2xl border-2 border-transparent hover:border-current transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 text-center"
              style={{ backgroundColor: ch.bg, color: ch.color }}
            >
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform duration-200"
                style={{ backgroundColor: ch.color }}
              >
                {ch.icon}
              </div>
              <div>
                <p className="font-bold text-base" style={{ color: ch.color }}>{ch.name}</p>
                <p className="text-xs text-gray-600 mt-0.5">{ch.desc}</p>
                <p className="text-[11px] text-gray-400 mt-1">{ch.sub}</p>
              </div>
              {ch.id === "livechat" && isOpen && (
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                  style={{ backgroundColor: ch.color }}
                >
                  Đang mở
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Câu hỏi thường gặp */}
      <div>
        <h3 className="font-bold text-(--title-color) mb-3">Câu hỏi thường gặp</h3>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <details
              key={i}
              className="group bg-gray-50 rounded-xl overflow-hidden border border-gray-100"
            >
              <summary className="flex items-center justify-between px-4 py-3.5 cursor-pointer list-none font-semibold text-sm text-(--title-color) hover:bg-gray-100 transition-colors">
                <span className="flex items-center gap-2">
                  <MdCheckCircleOutline className="text-(--main-color) shrink-0" size={18} />
                  {faq.q}
                </span>
                <svg
                  className="w-4 h-4 shrink-0 text-gray-400 transition-transform group-open:rotate-180"
                  fill="none" stroke="currentColor" viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </summary>
              <p className="px-4 pb-4 pt-1 text-sm text-gray-600 leading-relaxed">{faq.a}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
