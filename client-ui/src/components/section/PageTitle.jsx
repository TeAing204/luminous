import React from 'react'

const PageTitle = ({ lable1 = "Trang chủ", lable2 }) => {
  return (
    <div className='w-full h-[104px] flex flex-col justify-center space-y-1'>
      <div className='text-gray-800 text-sm'><span className='text-(--main-color)'>{lable1}</span> / {lable2}</div>
      <h1 className='text-xl md:text-2xl font-semibold text-(--title-color)'>{lable2}</h1>
    </div>
  )
}

export default PageTitle