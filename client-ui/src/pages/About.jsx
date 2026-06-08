import React from 'react';
import { Link } from 'react-router-dom';
import { FaLeaf, FaFlask, FaHandHoldingHeart } from 'react-icons/fa';
import { MdOutlineCrueltyFree, MdOutlineScience, MdNaturePeople } from 'react-icons/md';

const About = () => {
  return (
    <div className="bg-white min-h-screen">
      {/* SECTION 1: HERO BANNER */}
      <section className="relative w-full h-[60vh] min-h-[400px] flex items-center justify-center bg-gradient-to-br from-pink-50 to-[#f6f6f7] overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-10 left-10 w-32 h-32 bg-[var(--main-color)] rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-10 right-10 w-32 h-32 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-32 h-32 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <h2 className="text-sm md:text-base font-semibold text-[var(--main-color)] tracking-[0.2em] uppercase mb-4">Câu chuyện của chúng tôi</h2>
          <h1 className="text-4xl md:text-6xl font-bold text-[var(--title-color)] font-be tracking-tight mb-6 leading-tight">
            Đánh thức vẻ đẹp <br className="hidden md:block"/> tiềm ẩn cùng <span className="text-[var(--main-color)]">Luminous.</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Chúng tôi tin rằng mỗi phụ nữ đều sở hữu một vẻ đẹp độc bản. Nhiệm vụ của Luminous không phải là thay đổi bạn, mà là cung cấp những giải pháp tinh túy nhất để bạn tự tin tỏa sáng.
          </p>
        </div>
      </section>

      {/* SECTION 2: BRAND STORY */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          {/* Image Placeholder */}
          <div className="w-full lg:w-1/2 relative">
            <div className="aspect-[4/5] bg-gradient-to-tr from-pink-100 to-amber-50 rounded-[2rem] overflow-hidden shadow-2xl relative">
              {/* Decorative abstract shapes instead of a real image for now */}
              <div className="absolute inset-0 flex items-center justify-center opacity-10">
                 <FaLeaf size={250} className="text-[var(--main-color)] -rotate-12" />
              </div>
              <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-[var(--main-color)]/20 to-transparent"></div>
            </div>
            {/* Small floating badge */}
            <div className="absolute -bottom-8 -right-8 bg-white p-6 rounded-2xl shadow-xl hidden md:block border border-pink-50">
              <p className="text-4xl font-bold text-[var(--main-color)]">10+</p>
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mt-1">Năm nghiên cứu</p>
            </div>
          </div>
          
          {/* Text Content */}
          <div className="w-full lg:w-1/2 space-y-8">
            <h2 className="text-3xl md:text-4xl font-bold text-[var(--title-color)] relative inline-block">
              Khởi nguồn của Luminous
              <span className="absolute bottom-1 left-0 w-1/3 h-1.5 bg-amber-300 -z-10 transform -rotate-1"></span>
            </h2>
            <div className="space-y-6 text-gray-600 leading-relaxed text-lg">
              <p>
                Được thành lập vào năm 2018 bởi một đội ngũ các bác sĩ da liễu và chuyên gia mỹ phẩm hàng đầu, Luminous ra đời từ một trăn trở duy nhất: <strong className="text-[var(--main-color)] font-semibold">"Làm sao để phụ nữ Việt Nam có thể tiếp cận với những dòng mỹ phẩm cao cấp, an toàn nhưng vẫn phù hợp với khí hậu và đặc tính làn da Châu Á?"</strong>
              </p>
              <p>
                Chúng tôi bắt đầu hành trình của mình bằng việc tìm kiếm những nguyên liệu tự nhiên tinh khiết nhất. Từ những cánh đồng cúc La Mã ở Châu Âu, cho đến tinh chất rau má đặc trưng của Châu Á, mỗi thành phần đều được chắt lọc khắt khe.
              </p>
              <p>
                Luminous không chạy theo xu hướng làm đẹp chớp nhoáng (fast-beauty). Chúng tôi tập trung vào <strong className="text-gray-900">Nuôi dưỡng & Phục hồi</strong>. Trải qua hàng ngàn giờ trong phòng thí nghiệm, Luminous tự hào mang đến những sản phẩm không chứa Paraben, không hóa chất độc hại, thân thiện với cả làn da nhạy cảm nhất.
              </p>
            </div>
            <div className="pt-4">
              <div className="text-4xl text-gray-400 opacity-60 mb-2" style={{ fontFamily: "'Brush Script MT', 'Lucida Handwriting', cursive" }}>
                Luminous Founders
              </div>
              <p className="text-sm font-bold text-gray-900 mt-2 uppercase tracking-widest">Đội ngũ sáng lập</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: CORE VALUES */}
      <section className="py-24 bg-[#fcf9f9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[var(--title-color)] mb-6">Giá Trị Cốt Lõi</h2>
            <p className="text-lg text-gray-500">Những nguyên tắc bất di bất dịch định hình mọi sản phẩm và quyết định của chúng tôi.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {/* Value 1 */}
            <div className="bg-white p-10 rounded-[2rem] shadow-sm hover:shadow-xl transition-shadow duration-300 border border-gray-100 group">
              <div className="w-16 h-16 bg-pink-50 rounded-2xl flex items-center justify-center text-[var(--main-color)] mb-8 group-hover:scale-110 transition-transform duration-300">
                <FaLeaf size={32} />
              </div>
              <h3 className="text-xl font-bold text-[var(--title-color)] mb-4">Tự nhiên & Tinh khiết</h3>
              <p className="text-gray-500 leading-relaxed">
                Chúng tôi ưu tiên sử dụng các chiết xuất từ thiên nhiên. Hơn 90% thành phần trong các sản phẩm Luminous có nguồn gốc thực vật, đảm bảo sự lành tính tuyệt đối.
              </p>
            </div>
            
            {/* Value 2 */}
            <div className="bg-white p-10 rounded-[2rem] shadow-sm hover:shadow-xl transition-shadow duration-300 border border-gray-100 group">
              <div className="w-16 h-16 bg-pink-50 rounded-2xl flex items-center justify-center text-[var(--main-color)] mb-8 group-hover:scale-110 transition-transform duration-300">
                <FaFlask size={32} />
              </div>
              <h3 className="text-xl font-bold text-[var(--title-color)] mb-4">Khoa học Đột phá</h3>
              <p className="text-gray-500 leading-relaxed">
                Thiên nhiên cần có khoa học dẫn đường. Mọi công thức đều trải qua các vòng thử nghiệm lâm sàng gắt gao tại phòng lab để tối ưu hóa hiệu quả thẩm thấu.
              </p>
            </div>
            
            {/* Value 3 */}
            <div className="bg-white p-10 rounded-[2rem] shadow-sm hover:shadow-xl transition-shadow duration-300 border border-gray-100 group">
              <div className="w-16 h-16 bg-pink-50 rounded-2xl flex items-center justify-center text-[var(--main-color)] mb-8 group-hover:scale-110 transition-transform duration-300">
                <FaHandHoldingHeart size={32} />
              </div>
              <h3 className="text-xl font-bold text-[var(--title-color)] mb-4">Phát triển Bền vững</h3>
              <p className="text-gray-500 leading-relaxed">
                Chúng tôi nỗ lực giảm thiểu rác thải nhựa, sử dụng bao bì có thể tái chế và tích cực tham gia các dự án bảo vệ môi trường, vì một Trái Đất xanh.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: COMMITMENTS BANNER */}
      <section className="bg-[var(--main-color)] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-pink-400/50">
            <div className="flex flex-col items-center p-6">
              <MdOutlineCrueltyFree size={48} className="mb-4 text-pink-200" />
              <h4 className="text-lg font-bold mb-2">Cruelty-Free</h4>
              <p className="text-pink-100 text-sm">Không bao giờ thử nghiệm trên động vật trong toàn bộ quá trình nghiên cứu và sản xuất.</p>
            </div>
            <div className="flex flex-col items-center p-6">
              <MdOutlineScience size={48} className="mb-4 text-pink-200" />
              <h4 className="text-lg font-bold mb-2">Không Hóa Chất Độc Hại</h4>
              <p className="text-pink-100 text-sm">100% không chứa Paraben, Sulfates (SLS/SLES) hay hương liệu nhân tạo gây kích ứng.</p>
            </div>
            <div className="flex flex-col items-center p-6">
              <MdNaturePeople size={48} className="mb-4 text-pink-200" />
              <h4 className="text-lg font-bold mb-2">Dermatologically Tested</h4>
              <p className="text-pink-100 text-sm">Mỗi sản phẩm đều được kiểm nghiệm y tế khắt khe, phù hợp và an toàn cho mọi loại da.</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: CTA */}
      <section className="py-24 text-center px-4">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-[var(--title-color)] mb-8">Hãy bắt đầu hành trình chăm sóc da cùng Luminous ngay hôm nay.</h2>
          <Link to="/products" className="inline-block bg-[var(--main-color)] hover:bg-[#730a41] text-white font-bold py-4 px-10 rounded-full transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
            Khám phá Sản Phẩm
          </Link>
        </div>
      </section>
    </div>
  );
};

export default About;
