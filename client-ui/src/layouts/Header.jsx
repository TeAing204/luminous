import React, { useState } from 'react'
import NavbarTop from '../components/header/NavbarTop'
import NavbarMain from '../components/header/NavbarMain'
import NavbarBottom from '../components/header/NavbarBottom'
import AnnouncementBar from '../components/header/AnnouncementBar'

const Header = () => {
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  return (
    <div className='w-full'>
        <div className='px-2 md:px-10 xl:px-30'>
          <NavbarTop/>
          <NavbarMain setShowMobileSearch={setShowMobileSearch}/>
          <NavbarBottom/>
        </div>
        <AnnouncementBar showMobileSearch={showMobileSearch}/>
    </div>
  )
}

export default Header