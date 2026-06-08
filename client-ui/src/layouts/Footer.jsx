import React from 'react';
import { FaFacebookF, FaInstagram, FaTiktok, FaYoutube } from 'react-icons/fa';
import { IoMailOutline, IoCallOutline, IoLocationOutline } from 'react-icons/io5';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-[#fcf9f9] pt-16 border-t border-gray-200 text-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand Info */}
          <div className="space-y-6">
            <div>
              <Link to="/" className="text-3xl font-bold text-[var(--main-color)] tracking-tight font-be">
                Luminous<span className="text-[var(--title-color)]">.</span>
              </Link>
              <p className="mt-4 text-sm leading-relaxed text-gray-500">
                Tôn vinh vẻ đẹp tự nhiên của bạn với các dòng mỹ phẩm cao cấp, an toàn và lành tính. Luminous đồng hành cùng bạn trên hành trình tỏa sáng.
              </p>
            </div>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-gray-500 hover:bg-[var(--main-color)] hover:text-white transition-all duration-300 shadow-sm border border-gray-100 hover:scale-110 hover:shadow-md">
                <FaFacebookF size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-gray-500 hover:bg-[var(--main-color)] hover:text-white transition-all duration-300 shadow-sm border border-gray-100 hover:scale-110 hover:shadow-md">
                <FaInstagram size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-gray-500 hover:bg-[var(--main-color)] hover:text-white transition-all duration-300 shadow-sm border border-gray-100 hover:scale-110 hover:shadow-md">
                <FaTiktok size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-gray-500 hover:bg-[var(--main-color)] hover:text-white transition-all duration-300 shadow-sm border border-gray-100 hover:scale-110 hover:shadow-md">
                <FaYoutube size={18} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold text-[var(--title-color)] mb-6 relative inline-block">
              Về Luminous
              <span className="absolute bottom-0 left-0 w-1/2 h-0.5 bg-[var(--main-color)] -mb-2 rounded-full"></span>
            </h3>
            <ul className="space-y-4">
              <li><Link to="/about" className="text-gray-500 hover:text-[var(--main-color)] hover:translate-x-1 transition-all duration-200 flex items-center"><span className="mr-2 text-[var(--main-color)] text-xs">▸</span> Câu chuyện thương hiệu</Link></li>
              <li><Link to="/products" className="text-gray-500 hover:text-[var(--main-color)] hover:translate-x-1 transition-all duration-200 flex items-center"><span className="mr-2 text-[var(--main-color)] text-xs">▸</span> Sản phẩm nổi bật</Link></li>
              <li><Link to="/blog" className="text-gray-500 hover:text-[var(--main-color)] hover:translate-x-1 transition-all duration-200 flex items-center"><span className="mr-2 text-[var(--main-color)] text-xs">▸</span> Góc làm đẹp</Link></li>
              <li><Link to="/contact" className="text-gray-500 hover:text-[var(--main-color)] hover:translate-x-1 transition-all duration-200 flex items-center"><span className="mr-2 text-[var(--main-color)] text-xs">▸</span> Tuyển dụng</Link></li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h3 className="text-lg font-bold text-[var(--title-color)] mb-6 relative inline-block">
              Hỗ Trợ Khách Hàng
              <span className="absolute bottom-0 left-0 w-1/2 h-0.5 bg-[var(--main-color)] -mb-2 rounded-full"></span>
            </h3>
            <ul className="space-y-4">
              <li><Link to="/shipping-policy" className="text-gray-500 hover:text-[var(--main-color)] hover:translate-x-1 transition-all duration-200 flex items-center"><span className="mr-2 text-[var(--main-color)] text-xs">▸</span> Chính sách giao hàng</Link></li>
              <li><Link to="/return-policy" className="text-gray-500 hover:text-[var(--main-color)] hover:translate-x-1 transition-all duration-200 flex items-center"><span className="mr-2 text-[var(--main-color)] text-xs">▸</span> Chính sách đổi trả</Link></li>
              <li><Link to="/privacy-policy" className="text-gray-500 hover:text-[var(--main-color)] hover:translate-x-1 transition-all duration-200 flex items-center"><span className="mr-2 text-[var(--main-color)] text-xs">▸</span> Bảo mật thông tin</Link></li>
              <li><Link to="/faq" className="text-gray-500 hover:text-[var(--main-color)] hover:translate-x-1 transition-all duration-200 flex items-center"><span className="mr-2 text-[var(--main-color)] text-xs">▸</span> Câu hỏi thường gặp</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-bold text-[var(--title-color)] mb-6 relative inline-block">
              Thông Tin Liên Hệ
              <span className="absolute bottom-0 left-0 w-1/2 h-0.5 bg-[var(--main-color)] -mb-2 rounded-full"></span>
            </h3>
            <ul className="space-y-5 text-sm text-gray-500">
              <li className="flex items-start">
                <IoLocationOutline className="text-2xl text-[var(--main-color)] mr-3 shrink-0 mt-0.5" />
                <span>123 Đường Nguyễn Huệ, Quận 1, Thành phố Hồ Chí Minh, Việt Nam</span>
              </li>
              <li className="flex items-center">
                <IoCallOutline className="text-xl text-[var(--main-color)] mr-3 shrink-0" />
                <a href="tel:+84123456789" className="hover:text-[var(--main-color)] transition-colors duration-200">
                  +84 123 456 789 (Hotline)
                </a>
              </li>
              <li className="flex items-center">
                <IoMailOutline className="text-xl text-[var(--main-color)] mr-3 shrink-0" />
                <a href="mailto:support@luminous.com" className="hover:text-[var(--main-color)] transition-colors duration-200">
                  support@luminous.com
                </a>
              </li>
            </ul>
            
            {/* Newsletter Mini */}
            <div className="mt-6">
              <p className="text-sm font-medium text-[var(--title-color)] mb-3">Đăng ký nhận khuyến mãi:</p>
              <div className="flex group">
                <input 
                  type="email" 
                  placeholder="Nhập email của bạn..." 
                  className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-l-lg focus:outline-none focus:border-[var(--main-color)] focus:ring-1 focus:ring-[var(--main-color)] transition-colors"
                />
                <button className="bg-[var(--main-color)] hover:bg-[#730a41] text-white px-5 py-2.5 rounded-r-lg text-sm font-medium transition-colors duration-300 flex items-center justify-center">
                  Gửi
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="md:flex md:items-center md:justify-between flex-col md:flex-row text-center md:text-left">
            <p className="text-sm text-gray-500">
              &copy; {new Date().getFullYear()} Luminous Cosmetics. All rights reserved.
            </p>
            <div className="mt-4 md:mt-0 flex justify-center space-x-6 text-sm text-gray-500">
              <a href="#" className="hover:text-[var(--main-color)] transition-colors">Điều khoản dịch vụ</a>
              <a href="#" className="hover:text-[var(--main-color)] transition-colors">Bảo mật</a>
              <a href="#" className="hover:text-[var(--main-color)] transition-colors">Sitemap</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;