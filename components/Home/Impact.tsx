import React from 'react'

const Impact = () => {
  return (
    <div className="flex flex-col items-center py-4 gap-4 self-stretch">
      <div className="flex flex-col bg-[linear-gradient(178deg,_#727272_1.55%,_#363636_98.45%)] items-center justify-center py-8 md:py-12 xl:py-16 gap-4 overflow-clip rounded-lg w-[90vw] md:w-[81.875vw] xl:w-[81.875vw] h-[152px] md:h-[266px] xl:h-[416px]">
        <div className="flex flex-col items-center justify-center text-white text-center font-general-sans font-medium leading-[0] rounded-lg max-w-[379px] md:max-w-[669px] xl:max-w-[1314px] px-4 md:px-6 xl:px-8">
          {/* Heading */}
          <div className="flex flex-col justify-center relative shrink-0 text-[36px] md:text-[52px] xl:text-[64px] text-nowrap tracking-[-1.44px] md:tracking-[-2.08px] xl:tracking-[-2.56px]">
            <p className="leading-[99.95%] whitespace-pre">
              Make an Impact
            </p>
          </div>
          
          {/* Description */}
          <div className="flex flex-col justify-center opacity-60 relative shrink-0 text-[8px] md:text-[15px] xl:text-[24px] tracking-[-0.32px] md:tracking-[-0.6px] xl:tracking-[-0.96px] max-w-[292px] md:max-w-[548px] xl:max-w-[916px] mt-2 md:mt-4 xl:mt-6">
            <p className="leading-[99.95%]">
              At TYOS, your choice makes a difference. 1% of our profits are
              dedicated to building a better world, be a part of a community where
              we value the society
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Impact