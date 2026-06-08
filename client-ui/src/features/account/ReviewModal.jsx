import { useState } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Rating, TextField } from "@mui/material";
import reviewApi from "../../api/reviewApi";
import toast from "react-hot-toast";

const ReviewModal = ({ open, onClose, productId, productName }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!rating) {
      toast.error("Vui lòng chọn số sao");
      return;
    }
    
    setSubmitting(true);
    try {
      await reviewApi.createReview({ productId, rating, comment });
      toast.success("Cảm ơn bạn đã gửi đánh giá!");
      onClose(); // Đóng modal sau khi thành công
    } catch (error) {
      toast.error(error.response?.data?.message || "Lỗi khi gửi đánh giá");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={!submitting ? onClose : undefined} fullWidth maxWidth="sm">
      <DialogTitle className="text-(--title-color) font-bold border-b border-gray-100">
        Đánh giá sản phẩm
      </DialogTitle>
      <DialogContent className="pt-6">
        <p className="mb-4 text-gray-700 font-medium">{productName}</p>
        
        <div className="flex flex-col items-center my-6">
          <p className="mb-2 text-sm text-gray-500">Bạn cảm thấy sản phẩm này thế nào?</p>
          <Rating 
            value={rating} 
            onChange={(event, newValue) => setRating(newValue)} 
            size="large" 
          />
        </div>

        <TextField
          label="Nội dung đánh giá"
          multiline
          rows={4}
          fullWidth
          variant="outlined"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Chia sẻ cảm nhận của bạn về sản phẩm này..."
        />
      </DialogContent>
      <DialogActions className="p-4 border-t border-gray-100">
        <Button onClick={onClose} disabled={submitting} color="inherit">
          Hủy
        </Button>
        <Button 
          onClick={handleSubmit} 
          disabled={submitting || !rating} 
          variant="contained" 
          className="bg-(--main-color) hover:bg-black"
          disableElevation
        >
          {submitting ? "Đang gửi..." : "Gửi đánh giá"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ReviewModal;
