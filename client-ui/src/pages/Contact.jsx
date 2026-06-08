import React, { useState } from 'react';
import { useDispatch, useSelector } from "react-redux";
import { toggleWidget } from "../features/chat/chatSlice";
import { IoChatbubblesOutline, IoCallOutline, IoLocationOutline, IoSendOutline } from "react-icons/io5";
import { SiZalo } from "react-icons/si";
import { FaFacebookMessenger } from "react-icons/fa";
import { MdEmail, MdAccessTime, MdCheckCircleOutline } from "react-icons/md";
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';

const CONTACT_CONFIG = {
  zalo: {
    phone: "0909123456",
    link: "https://zalo.me/0909123456",
  },
  messenger: {
    pageId: "luminouscosmetics",
    link: "https://m.me/luminouscosmetics",
  },
  email: "support@luminous.com",
  phone: "0909 123 456",
  workingHours: "8:00 – 22:00 hàng ngày",
  address: "123 Đường Nguyễn Huệ, Quận 1, Thành phố Hồ Chí Minh, Việt Nam"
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
    href: null,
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

export default function Contact() {
  const dispatch = useDispatch();
  const { isOpen } = useSelector((state) => state.chat);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // States cho form liên hệ
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  const handleChannel = (ch) => {
    if (ch.id === "livechat") {
      dispatch(toggleWidget());
      if (!isOpen) {
        setTimeout(() => {
          window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
        }, 100);
      }
    } else {
      window.open(ch.href, "_blank", "noopener,noreferrer");
    }
  };

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [id]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await api.post('/public/contact', formData);
      toast.success("Đã gửi lời nhắn thành công! Chúng tôi sẽ phản hồi lại qua email của bạn.");
      setFormData({ name: '', email: '', phone: '', message: '' }); // Reset form
    } catch (error) {
      console.error("Lỗi khi gửi form liên hệ:", error);
      toast.error("Đã xảy ra lỗi khi gửi. Vui lòng thử lại sau.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#fcf9f9] min-h-screen pb-16">
      {/* Breadcrumbs / Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <nav className="text-sm font-medium text-gray-500 mb-2">
            <Link to="/" className="hover:text-[var(--main-color)] transition-colors">Trang chủ</Link>
            <span className="mx-2">/</span>
            <span className="text-gray-900">Liên hệ</span>
          </nav>
          <h1 className="text-3xl font-bold text-[var(--title-color)]">Liên Hệ Luminous</h1>
          <p className="mt-2 text-gray-500 max-w-2xl">
            Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ bạn. Vui lòng chọn kênh liên hệ phù hợp hoặc để lại tin nhắn, đội ngũ chăm sóc khách hàng sẽ phản hồi trong thời gian sớm nhất.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Cột trái: Thông tin & Các kênh */}
          <div className="lg:col-span-2 space-y-10">
            {/* Thông tin nhanh */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-4 bg-white rounded-xl px-5 py-4 shadow-sm border border-gray-100">
                <div className="w-12 h-12 rounded-full bg-pink-50 flex items-center justify-center text-[var(--main-color)] shrink-0">
                  <IoCallOutline size={24} />
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Hotline</p>
                  <p className="font-bold text-base text-[var(--title-color)]">{CONTACT_CONFIG.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 bg-white rounded-xl px-5 py-4 shadow-sm border border-gray-100">
                <div className="w-12 h-12 rounded-full bg-pink-50 flex items-center justify-center text-[var(--main-color)] shrink-0">
                  <MdEmail size={24} />
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Email</p>
                  <p className="font-bold text-base text-[var(--title-color)]">{CONTACT_CONFIG.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 bg-white rounded-xl px-5 py-4 shadow-sm border border-gray-100">
                <div className="w-12 h-12 rounded-full bg-pink-50 flex items-center justify-center text-[var(--main-color)] shrink-0">
                  <MdAccessTime size={24} />
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Giờ hoạt động</p>
                  <p className="font-bold text-base text-[var(--title-color)]">{CONTACT_CONFIG.workingHours}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 bg-white rounded-xl px-5 py-4 shadow-sm border border-gray-100">
                <div className="w-12 h-12 rounded-full bg-pink-50 flex items-center justify-center text-[var(--main-color)] shrink-0">
                  <IoLocationOutline size={24} />
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Địa chỉ chính</p>
                  <p className="font-bold text-sm leading-tight text-[var(--title-color)]">{CONTACT_CONFIG.address}</p>
                </div>
              </div>
            </div>

            {/* Các kênh chat */}
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="text-xl font-bold text-[var(--title-color)] mb-6 relative inline-block">
                Chọn kênh liên hệ nhanh
                <span className="absolute bottom-0 left-0 w-1/3 h-1 bg-[var(--main-color)] -mb-2 rounded-full"></span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-4">
                {channels.map((ch) => (
                  <button
                    key={ch.id}
                    onClick={() => handleChannel(ch)}
                    className="group flex flex-col items-center gap-3 p-6 rounded-2xl border-2 border-transparent hover:border-current transition-all duration-300 hover:shadow-lg hover:-translate-y-1 active:translate-y-0 text-center"
                    style={{ backgroundColor: ch.bg, color: ch.color }}
                  >
                    <div
                      className="w-16 h-16 rounded-full flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform duration-300"
                      style={{ backgroundColor: ch.color }}
                    >
                      {ch.icon}
                    </div>
                    <div>
                      <p className="font-bold text-lg" style={{ color: ch.color }}>{ch.name}</p>
                      <p className="text-sm text-gray-600 mt-1">{ch.desc}</p>
                      <p className="text-xs text-gray-500 mt-2 font-medium">{ch.sub}</p>
                    </div>
                    {ch.id === "livechat" && isOpen && (
                      <span
                        className="text-xs font-bold px-3 py-1 rounded-full text-white shadow-sm mt-2 animate-pulse"
                        style={{ backgroundColor: ch.color }}
                      >
                        Đang mở
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* FAQs */}
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="text-xl font-bold text-[var(--title-color)] mb-6 relative inline-block">
                Câu hỏi thường gặp
                <span className="absolute bottom-0 left-0 w-1/3 h-1 bg-[var(--main-color)] -mb-2 rounded-full"></span>
              </h3>
              <div className="space-y-4 mt-4">
                {faqs.map((faq, i) => (
                  <details
                    key={i}
                    className="group bg-gray-50 rounded-xl overflow-hidden border border-gray-200"
                  >
                    <summary className="flex items-center justify-between px-5 py-4 cursor-pointer list-none font-semibold text-base text-[var(--title-color)] hover:bg-gray-100 transition-colors">
                      <span className="flex items-center gap-3">
                        <MdCheckCircleOutline className="text-[var(--main-color)] shrink-0" size={20} />
                        {faq.q}
                      </span>
                      <svg
                        className="w-5 h-5 shrink-0 text-gray-400 transition-transform duration-300 group-open:rotate-180"
                        fill="none" stroke="currentColor" viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </summary>
                    <p className="px-5 pb-5 pt-2 text-sm text-gray-600 leading-relaxed border-t border-gray-100 mx-5 mt-2">{faq.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>

          {/* Cột phải: Form liên hệ */}
          <div>
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg shadow-pink-900/5 border border-pink-100 sticky top-24">
              <h3 className="text-xl font-bold text-[var(--title-color)] mb-2">Gửi tin nhắn cho chúng tôi</h3>
              <p className="text-sm text-gray-500 mb-6">Bạn có thắc mắc khác? Hãy điền vào form bên dưới, chúng tôi sẽ liên hệ lại sớm nhất.</p>
              
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Họ và tên *</label>
                  <input type="text" id="name" value={formData.name} onChange={handleInputChange} required disabled={isSubmitting} className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[var(--main-color)] focus:border-transparent outline-none transition-all disabled:bg-gray-100" placeholder="Nhập họ tên của bạn" />
                </div>
                
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email liên hệ *</label>
                  <input type="email" id="email" value={formData.email} onChange={handleInputChange} required disabled={isSubmitting} className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[var(--main-color)] focus:border-transparent outline-none transition-all disabled:bg-gray-100" placeholder="example@gmail.com" />
                </div>
                
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
                  <input type="tel" id="phone" value={formData.phone} onChange={handleInputChange} disabled={isSubmitting} className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[var(--main-color)] focus:border-transparent outline-none transition-all disabled:bg-gray-100" placeholder="0901234567" />
                </div>
                
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">Nội dung tin nhắn *</label>
                  <textarea id="message" value={formData.message} onChange={handleInputChange} required disabled={isSubmitting} rows={4} className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[var(--main-color)] focus:border-transparent outline-none transition-all resize-none disabled:bg-gray-100" placeholder="Bạn cần hỗ trợ vấn đề gì..."></textarea>
                </div>
                
                <button type="submit" disabled={isSubmitting} className="w-full flex items-center justify-center gap-2 bg-[var(--main-color)] hover:bg-[#730a41] text-white font-medium py-3 px-4 rounded-lg transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed">
                  <IoSendOutline size={20} />
                  {isSubmitting ? "Đang gửi..." : "Gửi tin nhắn"}
                </button>
              </form>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
