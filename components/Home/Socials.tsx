import Image from 'next/image'
import React from 'react'

const Socials = () => {
  return (
    <div className="flex flex-col items-center py-4 gap-8 md:gap-16">
      {/* Headings */}
      <div className="flex items-center justify-center gap-1 text-center">
        <h2 className="text-[36px] md:text-[52px] xl:text-[64px] font-general-sans font-medium text-black tracking-[-1.44px] md:tracking-[-2.08px] xl:tracking-[-2.56px] leading-[99.95%]">
        Follow Us on 
        </h2>
        <p className="">
          <Image src="/insta.svg" alt="instagram" width={60} height={60}/>
         
        </p>
      </div>

      {/* Horizontal Scroll Section */}
      <div className="w-[90vw] md:w-[81.875vw] py-6 overflow-x-auto scrollbar-hide">
        <div className="flex gap-[16px] justify-center items-center min-w-max">
          {/* 6 images that resize based on viewport */}
          <Image 
            src="/images/1.jpg" 
            alt="Best seller product 1" 
            width={300} 
            height={420} 
            className="w-[132px] h-44 md:w-[200px] md:h-[280px] xl:w-[300px] xl:h-[420px] shrink-0 rounded-lg shadow-[0px_8px_8px_0px_rgba(0,0,0,0.16)] object-cover" 
          />
          <Image 
            src="/images/2.jpg" 
            alt="Best seller product 2" 
            width={300} 
            height={420} 
            className="w-[132px] h-44 md:w-[200px] md:h-[280px] xl:w-[300px] xl:h-[420px] shrink-0 rounded-lg shadow-[0px_8px_8px_0px_rgba(0,0,0,0.16)] object-cover" 
          />
          <Image 
            src="/images/3.jpg" 
            alt="Best seller product 3" 
            width={300} 
            height={420} 
            className="w-[132px] h-44 md:w-[200px] md:h-[280px] xl:w-[300px] xl:h-[420px] shrink-0 rounded-lg shadow-[0px_8px_8px_0px_rgba(0,0,0,0.16)] object-cover" 
          />
          <Image 
            src="/images/4.jpg" 
            alt="Best seller product 4" 
            width={300} 
            height={420} 
            className="w-[132px] h-44 md:w-[200px] md:h-[280px] xl:w-[300px] xl:h-[420px] shrink-0 rounded-lg shadow-[0px_8px_8px_0px_rgba(0,0,0,0.16)] object-cover" 
          />
          <Image 
            src="/images/5.jpg" 
            alt="Best seller product 5" 
            width={300} 
            height={420} 
            className="w-[132px] h-44 md:w-[200px] md:h-[280px] xl:w-[300px] xl:h-[420px] shrink-0 rounded-lg shadow-[0px_8px_8px_0px_rgba(0,0,0,0.16)] object-cover" 
          />
          <Image 
            src="/images/6.jpg" 
            alt="Best seller product 6" 
            width={300} 
            height={420} 
            className="w-[132px] h-44 md:w-[200px] md:h-[280px] xl:w-[300px] xl:h-[420px] shrink-0 rounded-lg shadow-[0px_8px_8px_0px_rgba(0,0,0,0.16)] object-cover" 
          />
        </div>
      </div>

            
    </div>
  )
}

export default Socials