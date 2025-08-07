import BestSeller from '@/components/Home/BestSeller'
import Impact from '@/components/Home/Impact'
import LandingPage from '@/components/Home/LandingPage'
import NewArrivals from '@/components/Home/NewArrivals'
import Socials from '@/components/Home/Socials'

import React from 'react'

const Home = () => {
  return (
    <div >
        <LandingPage />
        <BestSeller />
        <NewArrivals />
        <Impact />
        <Socials />
    </div>
  )
} 

export default Home