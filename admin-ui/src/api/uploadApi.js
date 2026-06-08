import api from './axios';

/**
 * Upload 1 ảnh lên Cloudinary qua backend
 * @param {File} file - File ảnh
 * @param {string} folder - Thư mục trên Cloudinary (products, brands, categories)
 * @returns {Promise<string>} URL ảnh đã upload
 */
export const uploadImage = async (file, folder = 'products') => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);

  const response = await api.post('/admin/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data.url;
};

/**
 * Upload nhiều ảnh cùng lúc
 * @param {File[]} files - Danh sách file ảnh
 * @param {string} folder - Thư mục trên Cloudinary
 * @returns {Promise<string[]>} Danh sách URL
 */
export const uploadMultipleImages = async (files, folder = 'products') => {
  const formData = new FormData();
  files.forEach(file => formData.append('files', file));
  formData.append('folder', folder);

  const response = await api.post('/admin/upload/multiple', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data.urls;
};

/**
 * Xóa ảnh trên Cloudinary
 * @param {string} url - URL ảnh cần xóa
 */
export const deleteImage = async (url) => {
  await api.delete('/admin/upload', { params: { url } });
};
