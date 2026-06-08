import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import PageTitle from '../components/section/PageTitle'
import CategoryFilter from '../components/filter/CategoryFilter'
import PriceFilter from '../components/filter/PriceFilter'
import BrandFilter from '../components/filter/BrandFilter'
import ProductCard from '../features/products/ProductCard'
import ProductListCard from '../features/products/ProductListCard'
import SearchBar from '../components/filter/SearchBar'
import SortBy from '../components/filter/SortBy'
import ListView from '../features/products/ListView'
import Paginations from '../components/share/Paginations'
import { fetchPublicProducts } from '../features/products/productSlice'

const Products = () => {
  const dispatch = useDispatch()
  const [searchParams, setSearchParams] = useSearchParams()
  const { items, loading, pagination } = useSelector((state) => state.products)

  const [viewType, setViewType] = useState(() => {
    return localStorage.getItem('productViewType') || 'module'
  })

  useEffect(() => {
    localStorage.setItem('productViewType', viewType)
  }, [viewType])

  // Extract params from URL
  const pageNumber = searchParams.get('pageNumber') || 0
  const pageSize = searchParams.get('pageSize') || 9
  const sortBy = searchParams.get('sortBy') || 'createdAt'
  const sortDir = searchParams.get('sortDir') || 'desc'
  const keyword = searchParams.get('keyword') || ''
  const categoryId = searchParams.get('categoryId') || ''
  const brandId = searchParams.get('brandId') || ''
  const minPrice = searchParams.get('minPrice') || ''
  const maxPrice = searchParams.get('maxPrice') || ''

  useEffect(() => {
    dispatch(fetchPublicProducts({
      pageNumber,
      pageSize,
      sortBy,
      sortDir,
      keyword,
      categoryId,
      brandId,
      minPrice,
      maxPrice,
      status: 'ACTIVE' // Only show active products to public
    }))
  }, [dispatch, searchParams])

  return (
    <div className='w-full'>
      <div className='bg-(--main-color)/5 px-2 md:px-10 xl:px-30'>
        <PageTitle lable2="Sản phẩm" />
      </div>
      <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 my-8 md:my-12 gap-6 md:gap-8 px-2 md:px-10 xl:px-30'>
        <div className='col-span-1 space-y-6'>
          <CategoryFilter currentCategory={categoryId} />
          <PriceFilter minPrice={minPrice} maxPrice={maxPrice} />
          <BrandFilter currentBrand={brandId} />
        </div>
        <div className='md:col-span-2 lg:col-span-3 h-fit'>
          <div>
            <div className='flex flex-wrap items-end gap-4 lg:gap-6 py-8 shadow-xl rounded-xl px-6 mb-4 lg:mb-6 bg-white'>
              <div className='flex-1 min-w-[200px]'>
                <h2 className='font-semibold mb-1 text-(--title-color)'>Tìm kiếm sản phẩm</h2>
                <SearchBar initialValue={keyword} />
              </div>
              
              <div className='min-w-[180px]'>
                <h2 className='font-semibold mb-1 text-(--title-color)'>Sắp xếp</h2>
                <SortBy currentSort={`${sortBy},${sortDir}`} />
              </div>

              <div className='flex items-end gap-4'>
                <div>
                  <h2 className='font-semibold mb-1 text-(--title-color)'>Hiển thị</h2>
                  <ListView viewType={viewType} onViewChange={setViewType} />
                </div>

                {(keyword || categoryId || brandId || minPrice || maxPrice || sortBy !== 'createdAt' || sortDir !== 'desc') && (
                  <button 
                    onClick={() => setSearchParams({})}
                    className='text-sm text-white bg-(--main-color) px-5 h-[40px] rounded-lg font-semibold hover:bg-(--main-color)/90 transition-all shadow-md flex items-center justify-center whitespace-nowrap'
                  >
                    Xóa lọc
                  </button>
                )}
              </div>
            </div>
            <div>
              {/* phần active filter và clear */}
            </div>
          </div>

          {loading ? (
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6'>
              {[...Array(6)].map((_, index) => (
                <div key={index} className='bg-gray-100 animate-pulse h-80 rounded-xl'></div>
              ))}
            </div>
          ) : (
            <>
              {items.length > 0 ? (
                <div className={viewType === 'module' 
                  ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6' 
                  : 'flex flex-col gap-4 lg:gap-6'}
                >
                  {items.map((product) => (
                    viewType === 'module' ? (
                      <ProductCard key={product.productId} product={product} />
                    ) : (
                      <ProductListCard key={product.productId} product={product} />
                    )
                  ))}
                </div>
              ) : (
                <div className='text-center py-20 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200'>
                  <p className='text-gray-500'>Không tìm thấy sản phẩm nào phù hợp.</p>
                </div>
              )}
            </>
          )}

          <div className='mt-10'>
            <Paginations pagination={pagination} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Products
