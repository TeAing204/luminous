import React, { useEffect, useState } from 'react';
import { 
  MdSearch, MdRateReview, MdTrendingUp,
  MdStar, MdCheck, MdBlock, MdFilterList, 
  MdChevronLeft, MdChevronRight, MdReply
} from 'react-icons/md';
import Button from '../components/ui/Button';
import { useDispatch, useSelector } from 'react-redux';
import { fetchReviews, updateReviewStatus, setCurrentStatusFilter, replyToReview } from '../store/slices/reviewSlice';
import toast from 'react-hot-toast';
import dayjs from 'dayjs';

const QUICK_REPLIES = [
  "Cảm ơn bạn đã tin tưởng và ủng hộ Luminous!",
  "Rất tiếc vì trải nghiệm chưa tốt, shop sẽ liên hệ hỗ trợ bạn ngay.",
  "Cảm ơn đánh giá chân thành của bạn. Chúc bạn một ngày tốt lành!",
  "Shop đã ghi nhận góp ý và sẽ cải thiện hơn trong tương lai."
];

export default function Reviews() {
  const dispatch = useDispatch();
  const { reviews, loading, pageInfo, currentStatusFilter } = useSelector(state => state.reviews);
  
  const [currentPage, setCurrentPage] = useState(0);
  const [replyText, setReplyText] = useState({});

  useEffect(() => {
    dispatch(fetchReviews({ status: currentStatusFilter, page: currentPage, size: 10 }));
  }, [dispatch, currentStatusFilter, currentPage]);

  const handleStatusChange = (status) => {
    dispatch(setCurrentStatusFilter(status));
    setCurrentPage(0);
  };

  const handleApprove = async (id) => {
    try {
      await dispatch(updateReviewStatus({ id, status: 'APPROVED' })).unwrap();
      toast.success('Đã duyệt đánh giá');
    } catch (error) {
      toast.error(error);
    }
  };

  const handleReject = async (id) => {
    try {
      await dispatch(updateReviewStatus({ id, status: 'REJECTED' })).unwrap();
      toast.success('Đã từ chối đánh giá');
    } catch (error) {
      toast.error(error);
    }
  };

  const handleReplyChange = (id, text) => {
    setReplyText(prev => ({ ...prev, [id]: text }));
  };

  const handleSendReply = async (id) => {
    if (!replyText[id]) return;
    try {
      await dispatch(replyToReview({ id, reply: replyText[id] })).unwrap();
      toast.success('Đã gửi phản hồi');
    } catch (error) {
      toast.error(error);
    }
  };

  return (
    <div className="flex flex-col h-full relative space-y-10 pb-20 max-w-[1600px] mx-auto pt-6">
      
      {/* Header Section */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-on-surface mb-2">Quản lý Đánh giá</h1>
          <p className="text-on-surface-variant max-w-xl">Quản lý tiếng nói thương hiệu của bạn. Theo dõi, lọc và phản hồi ý kiến khách hàng trong thời gian thực.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-surface-container rounded-xl p-1 flex">
            <button 
              onClick={() => handleStatusChange('ALL')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors ${currentStatusFilter === 'ALL' ? 'text-on-surface bg-surface-container-highest' : 'text-on-surface-variant hover:text-on-surface'}`}>
              Tất cả
            </button>
            <button 
              onClick={() => handleStatusChange('PENDING')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors ${currentStatusFilter === 'PENDING' ? 'text-on-surface bg-surface-container-highest' : 'text-on-surface-variant hover:text-on-surface'}`}>
              Chờ duyệt
            </button>
            <button 
              onClick={() => handleStatusChange('APPROVED')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors ${currentStatusFilter === 'APPROVED' ? 'text-on-surface bg-surface-container-highest' : 'text-on-surface-variant hover:text-on-surface'}`}>
              Đã duyệt
            </button>
            <button 
              onClick={() => handleStatusChange('REJECTED')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors ${currentStatusFilter === 'REJECTED' ? 'text-on-surface bg-surface-container-highest' : 'text-on-surface-variant hover:text-on-surface'}`}>
              Đã từ chối
            </button>
          </div>
        </div>
      </section>

      {/* Reviews List */}
      <section className="px-4">
        <div className="bg-surface-container rounded-3xl p-2 md:p-6 shadow-xl border border-outline-variant">
          <div className="flex flex-col md:flex-row gap-4 mb-6 px-2 pt-2 items-center justify-between">
            <h2 className="text-xl font-bold text-on-surface">Danh sách Đánh giá {loading && <span className="text-sm font-normal text-on-surface-variant">(Đang tải...)</span>}</h2>
          </div>

          <div className="flex flex-col gap-4">
            {reviews.length === 0 && !loading && (
              <div className="text-center py-10 text-on-surface-variant">Không có đánh giá nào.</div>
            )}
            
            {reviews.map((review) => (
              <div key={review.reviewId} className="bg-surface p-5 rounded-2xl border border-outline-variant hover:border-primary/50 transition-colors flex flex-col md:flex-row gap-6">
                
                {/* Product Info Mini */}
                <div className="w-full md:w-48 shrink-0 flex flex-col items-center justify-center p-4 bg-surface-container-lowest rounded-xl border border-outline-variant/50">
                  <img src={review.productMainImage || "https://placehold.co/100x100"} alt="Product" className="w-20 h-20 object-cover rounded-lg shadow-sm mb-3" />
                  <p className="text-xs font-bold text-on-surface text-center line-clamp-2">{review.productName}</p>
                </div>

                {/* Review Content */}
                <div className="flex-1 flex flex-col justify-center">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full overflow-hidden border border-outline-variant">
                         <img src={review.userAvatar || "https://ui-avatars.com/api/?name=" + review.userName} alt="User" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-on-surface">{review.userName}</p>
                        <p className="text-xs text-on-surface-variant">{dayjs(review.createdAt).format('DD/MM/YYYY HH:mm')}</p>
                      </div>
                    </div>
                    {/* Status Badge */}
                    <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      review.status === 'APPROVED' ? 'bg-green-500/20 text-green-400' :
                      review.status === 'REJECTED' ? 'bg-red-500/20 text-red-400' :
                      'bg-yellow-500/20 text-yellow-500'
                    }`}>
                      {review.status === 'APPROVED' ? 'Đã duyệt' : review.status === 'REJECTED' ? 'Bị từ chối' : 'Chờ duyệt'}
                    </div>
                  </div>

                  <div className="flex mb-3 text-yellow-400">
                    {[...Array(5)].map((_, i) => (
                      <MdStar key={i} size={18} className={i < review.rating ? "text-yellow-400" : "text-surface-container-highest"} />
                    ))}
                  </div>

                  <p className="text-sm text-on-surface leading-relaxed mb-4">
                    {review.comment || <i>(Không có nội dung bình luận)</i>}
                  </p>

                  {/* Admin Reply Section */}
                  {review.adminReply ? (
                    <div className="bg-surface-container p-3 rounded-lg border border-outline-variant/50 mt-2">
                      <p className="text-xs font-bold text-primary mb-1">Phản hồi từ cửa hàng:</p>
                      <p className="text-sm text-on-surface-variant">{review.adminReply}</p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 mt-2">
                      {/* Quick Replies */}
                      <div className="flex flex-wrap gap-2 mb-1">
                        {QUICK_REPLIES.map((reply, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleReplyChange(review.reviewId, reply)}
                            className="text-[10px] bg-surface-container-highest hover:bg-primary/20 hover:text-primary text-on-surface-variant px-2 py-1 rounded-full transition-colors border border-outline-variant/30"
                          >
                            {reply}
                          </button>
                        ))}
                      </div>
                      
                      {/* Input Field */}
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          placeholder="Nhập câu trả lời..." 
                          value={replyText[review.reviewId] || ''}
                          onChange={(e) => handleReplyChange(review.reviewId, e.target.value)}
                          className="flex-1 bg-surface-container rounded-lg px-3 py-2 text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                        <Button variant="tonal" size="sm" onClick={() => handleSendReply(review.reviewId)}>
                          Gửi
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="shrink-0 flex flex-row md:flex-col gap-2 justify-center items-center border-t md:border-t-0 md:border-l border-outline-variant pt-4 md:pt-0 md:pl-6 mt-4 md:mt-0 w-full md:w-32">
                  {review.status !== 'APPROVED' && (
                    <Button variant="filled" className="!bg-green-600 !text-white w-full h-fit rounded-xl" onClick={() => handleApprove(review.reviewId)}>
                      <MdCheck size={18} className="mr-1" /> Duyệt
                    </Button>
                  )}
                  {review.status !== 'REJECTED' && (
                    <Button variant="outlined" className="!text-error !border-error/30 hover:!bg-error/10 w-full h-fit" onClick={() => handleReject(review.reviewId)}>
                      <MdBlock size={18} className="mr-1" /> Chặn
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pageInfo.totalPages > 1 && (
            <div className="flex justify-between items-center mt-6 pt-6 border-t border-outline-variant px-2">
              <span className="text-xs text-on-surface-variant font-medium">Trang {pageInfo.number + 1} / {pageInfo.totalPages}</span>
              <div className="flex gap-2">
                <Button variant="tonal" size="sm" disabled={pageInfo.number === 0} onClick={() => setCurrentPage(p => p - 1)}>
                  <MdChevronLeft size={18} />
                </Button>
                <Button variant="tonal" size="sm" disabled={pageInfo.last} onClick={() => setCurrentPage(p => p + 1)}>
                  <MdChevronRight size={18} />
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
