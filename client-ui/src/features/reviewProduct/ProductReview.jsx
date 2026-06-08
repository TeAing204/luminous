import { useState, useEffect, useMemo } from "react";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import { MdExpandMore } from "react-icons/md";
import { Rating } from "@mui/material";
import RatingBars from "./RatingBars";
import ReviewItem from "./ReviewItem";
import DOMPurify from "dompurify";
import reviewApi from "../../api/reviewApi";
import dayjs from "dayjs";

const ProductReview = ({ fullDescription, productId }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [filterRating, setFilterRating] = useState(null);

  useEffect(() => {
    if (!productId) return;
    reviewApi.getProductReviewStats(productId)
      .then(res => setStats(res.data))
      .catch(console.error);
  }, [productId]);

  useEffect(() => {
    if (!productId) return;
    setLoading(true);
    reviewApi.getProductReviews(productId, filterRating, 0, 50)
      .then(res => {
        setReviews(res.data.content || []);
      })
      .catch(err => {
        console.error("Lỗi khi tải đánh giá", err);
      })
      .finally(() => setLoading(false));
  }, [productId, filterRating]);

  const sanitizedHTML = fullDescription
    ? DOMPurify.sanitize(fullDescription, {
        ADD_TAGS: ['img'],
        ADD_ATTR: ['src', 'alt', 'style', 'class', 'width', 'height'],
      })
    : null;

  const averageRating = stats?.averageRating || 0;
  const totalReviews = stats?.totalReviews || 0;
  const ratingsDist = stats?.ratingsDist || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

  return (
    <div>
      <Accordion defaultExpanded
        className="my-4 border border-(--main-color)/5 overflow-hidden rounded-2xl shadow-sm"
        sx={{ boxShadow: "none", bgcolor: "var(--cream-color)"}}
      >
        <AccordionSummary
          expandIcon={<MdExpandMore className="text-(--main-color) text-2xl" />}
          aria-controls="description"
          id="description"
        >
          <div className="font-bold text-xl text-(--main-color) py-1">
            Mô tả chi tiết
          </div>
        </AccordionSummary>
        <AccordionDetails sx={{ bgcolor: "white", p: 4 }}>
          {sanitizedHTML ? (
            <div
              className="rich-content text-gray-700 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: sanitizedHTML }}
            />
          ) : (
            <div className="text-gray-700 leading-relaxed">
              Sản phẩm này hiện chưa có mô tả chi tiết.
            </div>
          )}
        </AccordionDetails>
      </Accordion>
      <Accordion
        defaultExpanded
        className="my-4 border border-(--main-color)/5"
        sx={{ boxShadow: "none", bgcolor: "var(--cream-color)" }}
      >
        <AccordionSummary
          expandIcon={<MdExpandMore className="text-(--main-color) text-2xl" />}
          aria-controls="review"
          id="review"
        >
          <div className="font-semibold text-xl text-(--main-color)">
            Đánh giá sản phẩm
          </div>
        </AccordionSummary>
        <AccordionDetails sx={{ bgcolor: "white", p: 4 }}>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-center pb-4">
            <div className="col-span-1 md:col-span-4 bg-(--main-color)/5 rounded-xl gap-2 flex flex-col items-center justify-center py-5">
              <h1 className="text-6xl text-(--title-color) font-bold">
                {averageRating}
              </h1>
              <Rating name="read-only" value={parseFloat(averageRating)} precision={0.5} readOnly />
              <h3 className="font-medium text-gray-500">
                Dựa trên {totalReviews} đánh giá
              </h3>
            </div>
            <div className="col-span-1 md:col-span-8">
              <RatingBars ratings={ratingsDist} />
            </div>
          </div>

          {/* Lọc theo sao */}
          <div className="flex flex-wrap gap-2 mt-4 pb-2">
            <button 
              onClick={() => setFilterRating(null)} 
              className={`px-4 py-2 rounded-full border text-sm font-semibold transition-all ${filterRating === null ? 'bg-(--main-color) text-white border-(--main-color)' : 'bg-white text-gray-600 border-gray-200 hover:border-(--main-color)'}`}
            >
              Tất cả ({stats?.totalReviews || 0})
            </button>
            {[5, 4, 3, 2, 1].map(star => (
              <button 
                key={star}
                onClick={() => setFilterRating(star)}
                className={`px-4 py-2 rounded-full border text-sm font-semibold transition-all flex items-center gap-1 ${filterRating === star ? 'bg-(--main-color) text-white border-(--main-color)' : 'bg-white text-gray-600 border-gray-200 hover:border-(--main-color)'}`}
              >
                {star} Sao ({stats?.ratingsDist?.[star] || 0})
              </button>
            ))}
          </div>
          
          <div className="mt-6 border-t border-gray-100 pt-6">
            {loading ? (
              <div className="text-center text-gray-500 my-10">Đang tải đánh giá...</div>
            ) : reviews.length === 0 ? (
              <div className="text-center text-gray-500 my-10">Sản phẩm chưa có đánh giá nào. Bạn hãy mua và là người đầu tiên đánh giá nhé!</div>
            ) : (
              reviews.map((item) => (
                <div key={item.reviewId} className="bg-white shadow-sm border border-gray-100 rounded-2xl p-6 flex flex-col gap-3 my-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.userAvatar || `https://ui-avatars.com/api/?name=${item.userName}`}
                        alt={item.userName}
                        className="w-10 h-10 rounded-full object-cover border border-gray-200"
                      />
                      <div>
                        <h3 className="font-semibold text-(--title-color)">{item.userName}</h3>
                        <p className="text-xs text-gray-500">{dayjs(item.createdAt).format("DD/MM/YYYY HH:mm")}</p>
                      </div>
                    </div>
                    <Rating value={item.rating} size="small" readOnly />
                  </div>

                  <p className="text-gray-700 leading-relaxed mt-2 text-sm">{item.comment}</p>
                  
                  {item.adminReply && (
                    <div className="mt-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                      <p className="text-xs font-bold text-(--main-color) mb-1">Phản hồi từ cửa hàng:</p>
                      <p className="text-sm text-gray-700">{item.adminReply}</p>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </AccordionDetails>
      </Accordion>
    </div>
  );
};

export default ProductReview;
