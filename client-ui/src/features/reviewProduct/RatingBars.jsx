
const RatingBars = ({ ratings }) => {
  const total = Object.values(ratings).reduce((a, b) => a + b, 0);

  return (
    <div className="flex flex-col gap-3">
      {Object.entries(ratings)
        .sort((a, b) => b[0] - a[0]) 
        .map(([star, count]) => {
          const percent = (count / total) * 100;

          return (
            <div key={star} className="flex items-center gap-3">
              <span className="w-10 text-sm">{star} sao</span>

              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-yellow-400"
                  style={{ width: `${percent}%` }}
                ></div>
              </div>

              <span className="w-6 text-sm">{count}</span>
            </div>
          );
        })}
    </div>
  );
};

export default RatingBars;
