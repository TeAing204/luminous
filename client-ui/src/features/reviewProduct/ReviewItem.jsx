import Rating from "@mui/material/Rating";

const ReviewItem = ({ avatar, name, date, title, content, stars }) => {
  return (
    <div className="bg-white shadow-md rounded-2xl p-6 flex flex-col gap-3 my-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={avatar}
            alt={name}
            className="w-12 h-12 rounded-full object-cover"
          />
          <div>
            <h3 className="font-semibold text-(--title-color)">{name}</h3>
            <p className="text-sm text-gray-500">{date}</p>
          </div>
        </div>

        <Rating value={stars} readOnly />
      </div>

      {/* Title */}
      <h2 className="text-xl font-semibold text-(--title-color)">{title}</h2>

      {/* Content */}
      <p className="text-gray-600 leading-relaxed">{content}</p>
    </div>
  );
};

export default ReviewItem;
