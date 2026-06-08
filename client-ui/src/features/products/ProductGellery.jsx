import ImageGallery from "react-image-gallery";
import "react-image-gallery/styles/css/image-gallery.css";
import "../../index.css"

const ProductGallery = ({ images: productImages }) => {
  const images = productImages && productImages.length > 0 
    ? productImages.map(img => ({
        original: img.imageUrl,
        thumbnail: img.imageUrl,
      }))
    : [
        {
          original: "https://via.placeholder.com/600?text=No+Image",
          thumbnail: "https://via.placeholder.com/150?text=No+Image",
        }
      ];

  return (
    <div className="w-full product-gallery-container border border-gray-100 rounded-2xl overflow-hidden p-2 bg-white shadow-sm">
      <ImageGallery
        items={images}
        showPlayButton={false}
        showFullscreenButton={true}
        thumbnailPosition="bottom"
        showNav={true}
      />
    </div>
  );
};

export default ProductGallery;
