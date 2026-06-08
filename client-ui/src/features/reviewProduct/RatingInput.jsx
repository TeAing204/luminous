import { Rating } from "@mui/material";

const RatingInput = ({ control, setValue, watch }) => {
  const ratingValue = watch("rating") || 0;

  return (
    <div className="flex flex-col gap-1 w-full">
      <label className="font-semibold text-base pb-1 text-(--title-color)">
        Đánh giá của bạn
      </label>

      <Rating
        name="rating"
        value={ratingValue}
        onChange={(_, value) => setValue("rating", value)}
        size="large"
      />
    </div>
  );
};

export default RatingInput;