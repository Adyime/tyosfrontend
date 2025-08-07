import Image from 'next/image'
import React from 'react'

const Footer = () => {
  return (
    <div className="flex flex-col items-center py-4 gap-4 self-stretch">
      <div className="flex flex-col items-center justify-start pb-20 pt-[25px] md:pt-[25px] xl:pt-[61px] px-0 relative w-full">
        {/* Main Footer Content */}
        <div className="flex border-b border-black border-solid flex-col md:flex-row xl:flex-row gap-[7px] md:gap-[31px] xl:gap-16 items-start justify-between pb-[19px] pt-5 px-px relative w-[90vw] md:w-[81.875vw] xl:w-[81.875vw] min-h-[399px] md:min-h-[316px] xl:min-h-[429px]">
          
          {/* Logo and Tagline */}
                     <div className="flex flex-col gap-4 h-[83px] items-start justify-start p-0 relative w-[93px] md:w-[93px] xl:w-[93px]">
            <div className="h-[42px] md:h-[42px] xl:h-[68px] w-[123px] md:w-[123px] xl:w-[200px] shrink-0">
              <Image 
                src="/footerlogo.svg" 
                alt="TYOS Logo" 
                width={200} 
                height={68} 
                className="w-full h-full object-contain" 
              />
            </div>
            <div className="font-general-sans font-medium text-black text-[12px] md:text-[16px] xl:text-[14px] text-center tracking-[-0.48px] md:tracking-[-0.64px] xl:tracking-[-0.56px] leading-[1.5] whitespace-pre">
              Your #1 Platform for Learning
            </div>
          </div>

          {/* Footer Links and Contact */}
          <div className="flex flex-row gap-[66px] md:gap-[31px] xl:gap-16 items-start justify-center p-0 relative w-full md:w-auto xl:w-auto">
            {/* Company Information */}
            <div className="flex flex-col gap-4 items-start justify-start p-0 relative">
              <div className="font-general-sans font-medium text-black text-[16px] md:text-[20px] xl:text-[20px] text-center tracking-[-0.64px] md:tracking-[-0.8px] xl:tracking-[-0.8px] leading-[1.5] whitespace-pre">
                Company Information
              </div>
              <div className="flex flex-col font-general-sans font-medium gap-2.5 items-start justify-start text-black text-[12px] md:text-[16px] xl:text-[16px] text-center tracking-[-0.48px] md:tracking-[-0.64px] xl:tracking-[-0.64px] leading-[1.5]">
                <div className="relative shrink-0">
                  <p className="text-nowrap cursor-pointer hover:underline whitespace-pre">About Us</p>
                </div>
                <div className="relative shrink-0">
                  <p className="text-nowrap cursor-pointer hover:underline whitespace-pre">Blogs</p>
                </div>
                <div className="relative shrink-0">
                  <p className="text-nowrap cursor-pointer hover:underline whitespace-pre">Contact Us</p>
                </div>
                <div className="relative shrink-0">
                  <p className="text-nowrap cursor-pointer hover:underline whitespace-pre">Privacy Policy</p>
                </div>
                <div className="relative shrink-0">
                  <p className="text-nowrap cursor-pointer hover:underline whitespace-pre">Shipping Policy</p>
                </div>
                <div className="relative shrink-0">
                  <p className="text-nowrap cursor-pointer hover:underline whitespace-pre">Return and Refund Policy</p>
                </div>
                <div className="relative shrink-0">
                  <p className="text-nowrap cursor-pointer hover:underline whitespace-pre">Terms & Condition</p>
                </div>
              </div>
            </div>

            {/* Connect With Us */}
            <div className="flex flex-col gap-4 items-start justify-start p-0 relative">
              <div className="font-general-sans font-medium text-black text-[16px] md:text-[20px] xl:text-[20px] text-center tracking-[-0.64px] md:tracking-[-0.8px] xl:tracking-[-0.8px] leading-[1.5] whitespace-pre">
                Connect With Us
              </div>
              <div className="flex flex-col font-general-sans font-medium gap-2.5 items-start justify-start text-black text-[12px] md:text-[16px] xl:text-[16px] text-center tracking-[-0.48px] md:tracking-[-0.64px] xl:tracking-[-0.64px] leading-[1.5]">
                <div className="relative shrink-0">
                  <p className="text-nowrap cursor-pointer hover:underline whitespace-pre">+123456789</p>
                </div>
                <div className="relative shrink-0">
                  <p className="text-nowrap cursor-pointer hover:underline whitespace-pre">tyos@gmail.com</p>
                </div>
                <div className="relative shrink-0">
                  <p className="text-nowrap cursor-pointer hover:underline whitespace-pre">(Mon-Sat, 10:00am till 6:00pm)</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section - Copyright and Social Icons */}
        <div className="flex flex-row items-center justify-between px-px py-5 relative w-[90vw] md:w-[81.875vw] xl:w-[81.875vw]">
          <div className="font-general-sans font-medium text-black text-[16px] md:text-[20px] xl:text-[20px] text-center tracking-[-0.64px] md:tracking-[-0.8px] xl:tracking-[-0.8px] leading-[1.5] w-[162px] md:w-[212px] xl:w-[212px]">
            Copyright © 2025 | Tyos
          </div>
          <div className="flex flex-row gap-4 items-center justify-center p-0 relative">
            <div className="relative cursor-pointer shrink-0 w-5 h-5 md:w-6 md:h-6 xl:w-6 xl:h-6">
              <Image 
                src="/facebook.svg" 
                alt="Facebook" 
                width={24} 
                height={24} 
                className="w-full h-full" 
              />
            </div>
            <div className="relative cursor-pointer shrink-0 w-5 h-5 md:w-6 md:h-6 xl:w-6 xl:h-6">
              <Image 
                src="/instagram.svg" 
                alt="Instagram" 
                width={24} 
                height={24} 
                className="w-full h-full" 
              />
            </div>
            <div className="relative cursor-pointer shrink-0 w-5 h-5 md:w-6 md:h-6 xl:w-6 xl:h-6">
              <Image 
                src="/twitter.svg" 
                alt="Twitter" 
                width={24} 
                height={24} 
                className="w-full h-full" 
              />
            </div>
          </div>
        </div>
      </div>
      
      
    </div>
  )
}

export default Footer