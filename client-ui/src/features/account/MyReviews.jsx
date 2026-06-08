import { useState, useEffect } from "react";
import { Button, Rating } from "@mui/material";
import reviewApi from "../../api/reviewApi";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { Link } from "react-router-dom";

const MyReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reviewApi.getMyReviews()
      .then(res => {
        setReviews(res.data);
      })
      .catch(err => {
        toast.error("Không thể tải danh sách đánh giá");
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div>Đang tải đánh giá...</div>;

  return (
    <div>
      <h1 className="text-2xl text-(--title-color) font-semibold">
        Đánh giá của tôi
      </h1>

      {reviews.length === 0 && <div className="mt-4 text-gray-500">Bạn chưa có đánh giá nào.</div>}

      {reviews.map((item) => (
        <div key={item.reviewId} className="shadow my-6 p-5 rounded-xl">
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            <div className="flex items-center gap-4">
              <Link to={`/product/${item.productSlug}`}>
                  <img
                    src={item.productMainImage || "/placeholder.jpg"}
                    alt={item.productName}
                    className="w-12 h-12 border border-gray-100 rounded-md object-cover"
                  />
              </Link>
              <div>
                <Link to={`/product/${item.productSlug}`} className="text-(--title-color) font-semibold hover:text-(--main-color) transition-colors">
                    {item.productName}
                </Link>
                <span className="text-gray-500 text-xs block">
                  Đánh giá ngày {item.createdAt ? format(new Date(item.createdAt), 'dd/MM/yyyy') : ''}
                </span>
              </div>
            </div>

            <Rating value={item.rating} readOnly />
          </div>

          <div className="text-neutral-700 font-be my-3">
            {item.comment}
          </div>
        </div>
      ))}
    </div>
  );
};

export default MyReviews;
