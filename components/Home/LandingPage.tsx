import Image from 'next/image'
import React from 'react'

const LandingPage = () => {
  return (
   <div className="flex flex-col mt-17 xl:mt-20 items-center py-4 gap-4 self-stretch">

    {/* top section */}
  <div className="flex flex-col justify-center items-center gap-4">
  <div className="flex flex-col items-start gap-1">
   {/* Promo Banner */}
  <div className="flex w-[90vw] md:w-[81.875vw] py-3 flex-col justify-center items-center gap-2 rounded bg-black">
  <p className="text-white  py-[0.7rem]  text-center font-general-sans text-[0.6rem] md:text-[0.625rem] xl:text-[1rem]  not-italic font-medium leading-[0.8rem] md:leading-[0.625rem] xl:leading-[1.34931rem] uppercase">
  Use coupon “SPORTS30” and Get 15% Off on purchases above ₹2500 & Get 30% Off on purchases above ₹5000
</p>

</div>

{/* Main banner */}
<div className="flex w-[90vw] md:w-[81.875vw] flex-col justify-center items-center">
 <Image 
   src="/banner.svg" 
   alt="NIVIA Pickleball promotional banner" 
   width={1310} 
   height={400} 
   className="w-full h-auto rounded object-cover" 
   priority
 />
</div>


</div>

</div>
{/* bottom section */}
<div className="w-[90vw] md:w-[81.875vw] py-6 overflow-x-auto scrollbar-hide">
  <div className="flex gap-[16px] justify-center items-center min-w-max">
    {/* 6 images that resize based on viewport */}
    <Image 
      src="/images/1.jpg" 
      alt="Product showcase 1" 
      width={300} 
      height={420} 
      className="w-[132px] h-44 md:w-[200px] md:h-[280px] xl:w-[300px] xl:h-[420px] shrink-0 rounded-lg shadow-[0px_8px_8px_0px_rgba(0,0,0,0.16)] object-cover" 
    />
    <Image 
      src="/images/2.jpg" 
      alt="Product showcase 2" 
      width={300} 
      height={420} 
      className="w-[132px] h-44 md:w-[200px] md:h-[280px] xl:w-[300px] xl:h-[420px] shrink-0 rounded-lg shadow-[0px_8px_8px_0px_rgba(0,0,0,0.16)] object-cover" 
    />
    <Image 
      src="/images/3.jpg" 
      alt="Product showcase 3" 
      width={300} 
      height={420} 
      className="w-[132px] h-44 md:w-[200px] md:h-[280px] xl:w-[300px] xl:h-[420px] shrink-0 rounded-lg shadow-[0px_8px_8px_0px_rgba(0,0,0,0.16)] object-cover" 
    />
    <Image 
      src="/images/4.jpg" 
      alt="Product showcase 4" 
      width={300} 
      height={420} 
      className="w-[132px] h-44 md:w-[200px] md:h-[280px] xl:w-[300px] xl:h-[420px] shrink-0 rounded-lg shadow-[0px_8px_8px_0px_rgba(0,0,0,0.16)] object-cover" 
    />
    <Image 
      src="/images/5.jpg" 
      alt="Product showcase 5" 
      width={300} 
      height={420} 
      className="w-[132px] h-44 md:w-[200px] md:h-[280px] xl:w-[300px] xl:h-[420px] shrink-0 rounded-lg shadow-[0px_8px_8px_0px_rgba(0,0,0,0.16)] object-cover" 
    />
    <Image 
      src="/images/6.jpg" 
      alt="Product showcase 6" 
      width={300} 
      height={420} 
      className="w-[132px] h-44 md:w-[200px] md:h-[280px] xl:w-[300px] xl:h-[420px] shrink-0 rounded-lg shadow-[0px_8px_8px_0px_rgba(0,0,0,0.16)] object-cover" 
    />
  </div>
</div>


 </div>
 
  )
}

export default LandingPage