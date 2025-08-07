"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { notifyAuthChange } from "@/lib/auth-events";

const Navbar = () => {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [hideTimeout, setHideTimeout] = useState<NodeJS.Timeout | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileSubmenuOpen, setMobileSubmenuOpen] = useState<string | null>(null);
  const [mobileCategoryOpen, setMobileCategoryOpen] = useState<string | null>(null);
  const [isSignedIn, setIsSignedIn] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  const handleMouseEnter = (item: string) => {
    if (hideTimeout) {
      clearTimeout(hideTimeout);
      setHideTimeout(null);
    }
    setHoveredItem(item);
  };

  const handleMouseLeave = () => {
    const timeout = setTimeout(() => {
      setHoveredItem(null);
    }, 150); 
    setHideTimeout(timeout);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
    setMobileSubmenuOpen(null); 
    setMobileCategoryOpen(null); 
  };

  const handleMobileSubmenu = (item: string) => {
    if (mobileSubmenuOpen === item) {
      setMobileSubmenuOpen(null); // Close if already open
      setMobileCategoryOpen(null); // Close any open categories
    } else {
      setMobileSubmenuOpen(item); // Open the clicked submenu
      setMobileCategoryOpen(null); // Close any open categories
    }
  };

  const handleMobileCategory = (category: string) => {
    if (mobileCategoryOpen === category) {
      setMobileCategoryOpen(null); // Close if already open
    } else {
      setMobileCategoryOpen(category); // Open the clicked category
    }
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
    setMobileSubmenuOpen(null);
    setMobileCategoryOpen(null);
  };

  const handleSignOut = async () => {
    try {
      await authClient.signOut();
      setIsSignedIn(false);
      // Notify other components of auth state change
      notifyAuthChange();
      // Optionally redirect to home or refresh the page
      window.location.href = '/';
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  // Check authentication status on component mount and listen for changes
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: session } = await authClient.getSession();
        const isAuthenticated = !!session;
        setIsSignedIn(isAuthenticated);
        console.log("Auth check result:", isAuthenticated); // Debug log
      } catch (error) {
        console.error("Error checking session:", error);
        setIsSignedIn(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();

    // Listen for storage events (when user signs in/out in another tab)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key?.includes('better-auth') || e.key?.includes('session') || e.key === null) {
        console.log("Storage change detected, rechecking auth"); // Debug log
        checkAuth();
      }
    };

    // Listen for focus events (when user comes back to the tab)
    const handleFocus = () => {
      console.log("Window focus detected, rechecking auth"); // Debug log
      checkAuth();
    };

    // Listen for custom auth events
    const handleAuthChange = () => {
      console.log("Custom auth change detected"); // Debug log
      checkAuth();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('auth-change', handleAuthChange);

    // Also check for popstate events (navigation)
    window.addEventListener('popstate', checkAuth);

    // Set up periodic check as fallback (every 30 seconds)
    const intervalCheck = setInterval(() => {
      if (!loading) {
        checkAuth();
      }
    }, 30000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('auth-change', handleAuthChange);
      window.removeEventListener('popstate', checkAuth);
      clearInterval(intervalCheck);
    };
  }, [loading]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (hideTimeout) {
        clearTimeout(hideTimeout);
      }
    };
  }, [hideTimeout]);

  const categoryData = {
    "All Sports": {
      categories: [
        {
          title: "Pickleball",
          items: [
            "Pickleball Rackets",
            "Pickle Balls",
            "Pickle Shoes",
            "Pickle Gloves",
            "Pickle Bags",
            "Pickle Accessories"
          ]
        },
        {
          title: "Paddle Tennis",
          items: [
            "Paddle Rackets",
            "Paddle Balls",
            "Paddle Shoes",
            "Paddle Gloves",
            "Paddle Bags",
            "Paddle Accessories"
          ]
        },
        {
          title: "Fitnotics",
          items: [
            "Gym & Training Gloves",
            "Gym & Training Belts",
            "Fitness Accessories"
          ]
        },
        {
          title: "Cricket",
          items: [
            "Cricket Plastic Set",
            "Cricket Plastic Bat",
            "Balls",
            "Accessories"
          ]
        }
      ]
    }
  };

  return (
    <div className="flex absolute z-50  w-[90vw]   md:w-[81.875vw] my-3 px-6 py-3 justify-between items-center rounded border border-black/20 bg-transparent shadow-[0_8px_8px_0_rgba(0,0,0,0.16)] font-general-sans">
      <Link href="/">
      <Image
        src="/logo.svg"
        alt="logo"
        width={100}
        height={100}
        className="order-2 xl:order-1 w-[2rem] h-[2rem] md:w-[2.5rem] md:h-[2.5rem] xl:w-[3.375rem] xl:h-[3.0625rem] "
      />
      </Link>
      <div className="hidden order-1   xl:flex  justify-center items-center gap-2 relative">
        <div 
          className="flex flex-col justify-center cursor-pointer items-center p-2 gap-[0.625rem] relative"
          onMouseEnter={() => handleMouseEnter("All Sports")}
          onMouseLeave={handleMouseLeave}
        >
          <Link href={"/products"} className="text-black text-center font-[General Sans] text-base not-italic font-medium leading-[1.34931rem] tracking-[-0.04rem]">
            All Sports
          </Link>
          
          {/* Dropdown Modal */}
          {hoveredItem === "All Sports" && (
            <div 
              className="absolute top-full left-0 mt-6 bg-white rounded-lg shadow-lg z-50 xl:flex w-[67vw] min-h-[24.125rem] px-[3.8125rem] py-[1.625rem] justify-between items-start"
              onMouseEnter={() => handleMouseEnter("All Sports")}
              onMouseLeave={handleMouseLeave}
            >
              <div className="flex  gap-8  w-full h-full">
                {categoryData["All Sports"].categories.map((category, index) => (
                  <div key={index} className="flex flex-col w-full  gap-4">
                    <div className="flex flex-col items-start justify-center">
                      <h3 className="text-black text-center font-['General_Sans:Medium',_sans-serif] text-[20px] font-medium leading-[99.95%] tracking-[-0.8px] whitespace-pre">
                        {category.title}
                      </h3>
                    </div>
                    <div className="flex flex-col items-start gap-[16px]">
                      {category.items.map((item, itemIndex) => (
                        <div key={itemIndex} className="flex flex-col  justify-center opacity-80">
                          <p className="text-black text-center font-['General_Sans:Medium',_sans-serif] text-[16px] font-medium leading-[99.95%] tracking-[-0.64px] whitespace-pre cursor-pointer hover:opacity-100 transition-opacity">
                            {item}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        
        <div className="flex flex-col cursor-pointer justify-center items-center p-2 gap-[0.625rem]">
          <h4 className="text-black text-center font-[General Sans] text-base not-italic font-medium leading-[1.34931rem] tracking-[-0.04rem]">
            Pickleball
          </h4>
        </div>
        <div className="flex flex-col cursor-pointer justify-center items-center p-2 gap-[0.625rem]">
          <h4 className="text-black text-center font-[General Sans] text-base not-italic font-medium leading-[1.34931rem] tracking-[-0.04rem]">
            Paddle-Tennis
          </h4>
        </div>
        <div className="flex flex-col cursor-pointer justify-center items-center p-2 gap-[0.625rem]">
          <h4 className="text-black text-center font-[General Sans] text-base not-italic font-medium leading-[1.34931rem] tracking-[-0.04rem]">
            Fitness
          </h4>
        </div>
        <div className="flex flex-col cursor-pointer justify-center items-center p-2 gap-[0.625rem]">
          <h4 className="text-black text-center font-[General Sans] text-base not-italic font-medium leading-[1.34931rem] tracking-[-0.04rem]">
            Apparel
          </h4>
        </div>
        <div className="flex flex-col cursor-pointer justify-center items-center p-2 gap-[0.625rem]">
          <h4 className="text-black text-center font-[General Sans] text-base not-italic font-medium leading-[1.34931rem] tracking-[-0.04rem]">
            Accessories
          </h4>
        </div>
        {/* <div className="flex flex-col cursor-pointer justify-center items-center p-2 gap-[0.625rem]">
          <h4 className="text-black text-center font-[General Sans] text-base not-italic font-medium leading-[1.34931rem] tracking-[-0.04rem]">
            Offer
          </h4>
        </div> */}
        <div className="flex flex-col cursor-pointer  justify-center items-center p-2 gap-[0.625rem]">
          <h4 className="text-black text-center font-[General Sans] text-base not-italic font-medium leading-[1.34931rem] tracking-[-0.04rem]">
            Associations & Affiliations
          </h4>
        </div>
        <div className="flex flex-col cursor-pointer    justify-center items-center p-2 gap-[0.625rem]">
          <h4 className="text-black text-center font-[General Sans] text-base not-italic font-medium leading-[1.34931rem] tracking-[-0.04rem]">
            Blogs
          </h4>
        </div>
      </div>
      <div className="flex  order-3 xl:order-2 justify-center items-center gap-1">
        <div className=" hidden md:hidden lg:hidden xl:flex items-center cursor-pointer p-[0.625rem] gap-[0.625rem]">
          <Image
            src="/search.svg"
            alt="search"
            width={100}
            height={100}
            className="w-[1.125rem] h-[1.125rem] stroke-2 stroke-black shrink-0 aspect-[16/16]"
          />
        </div>
        <Link href="/cart" className="flex items-center cursor-pointer p-[0.625rem] gap-[0.625rem]">
          <Image
            src="/cart.svg"
            alt="user"
            width={100}
            height={100}
            className="w-[1.125rem] h-[1.125rem] stroke-2 stroke-black shrink-0 aspect-[16/16]"
          />
        </Link>
        {!loading && (
          isSignedIn ? (
            <div 
              className="hidden md:flex xl:flex items-center cursor-pointer p-[0.625rem] gap-[0.625rem] relative"
              onMouseEnter={() => handleMouseEnter("Profile")}
              onMouseLeave={handleMouseLeave}
            >
              <Image
                src="/profile.svg"
                alt="profile"
                width={100}
                height={100}
                className="w-[1.125rem] h-[1.125rem] stroke-2 stroke-black shrink-0 aspect-[16/16]"
              />
              
              {/* Profile Dropdown Modal */}
              {hoveredItem === "Profile" && (
                <div 
                  className="absolute top-full right-0 mt-6 bg-white rounded-lg shadow-lg z-50 min-w-[12rem] px-4 py-3"
                  onMouseEnter={() => handleMouseEnter("Profile")}
                  onMouseLeave={handleMouseLeave}
                >
                  <div className="flex flex-col gap-3">
                    <Link 
                      href="/profile"
                      className="flex items-center gap-3 px-3 py-2 text-black hover:bg-gray-50 rounded-md transition-colors"
                    >
                      <Image
                        src="/profile.svg"
                        alt="profile"
                        width={16}
                        height={16}
                        className="w-4 h-4"
                      />
                      <span className="text-sm font-medium">My Profile</span>
                    </Link>
                    <button
                      onClick={handleSignOut}
                      className="flex items-center gap-3 px-3 py-2 text-red-600 hover:bg-red-50 rounded-md transition-colors w-full text-left"
                    >
                      <svg 
                        width="16" 
                        height="16" 
                        viewBox="0 0 24 24" 
                        fill="none" 
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-4 h-4"
                      >
                        <path 
                          d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" 
                          stroke="currentColor" 
                          strokeWidth="2" 
                          strokeLinecap="round" 
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span className="text-sm font-medium">Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link 
              href="/auth/sign-in" 
              className="hidden md:flex xl:flex items-center cursor-pointer p-[0.625rem] gap-[0.625rem] bg-black text-white rounded-md hover:bg-gray-800 transition-colors"
            >
              <span className="text-sm font-medium px-2">Login</span>
            </Link>
          )
        )}
      </div>

      <div className=" flex xl:hidden justify-center items-center gap-1">
        <div 
          className="flex items-center cursor-pointer p-[0.625rem] gap-[0.625rem]"
          onClick={toggleMobileMenu}
        >
          <Image
            src="/menu.svg"
            alt="menu"
            width={100}
            height={100}
            className="w-[1.125rem] h-[1.125rem] stroke-2 stroke-black shrink-0 aspect-[16/16]"
          />
        </div>
      </div>

      {/* Mobile Menu Modal */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 xl:hidden">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/50"
            onClick={closeMobileMenu}
          />
          
          {/* Modal Content */}
          <div className="fixed top-0 left-0 w-[90vw] max-w-md h-screen bg-white shadow-[0_8px_8px_0_rgba(0,0,0,0.16)] border border-black/20 flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-black/10 flex-shrink-0">
              <Image
                src="/logo.svg"
                alt="logo"
                width={32}
                height={32}
                className="w-8 h-8"
              />
              <button 
                onClick={closeMobileMenu}
                className="p-2 text-black hover:opacity-70"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>

            {/* Menu Items - Scrollable */}
            <div className="px-6 py-4 flex-1 overflow-y-auto scrollbar-hide">
              {/* All Sports with submenu */}
              <div className="border-b border-black/10 pb-4 mb-4">
                <button
                  onClick={() => handleMobileSubmenu("All Sports")}
                  className="w-full flex justify-between items-center py-3 text-left"
                >
                  <span className="text-black font-[General Sans] text-base not-italic font-medium leading-[1.34931rem] tracking-[-0.04rem]">
                    All Sports
                  </span>
                  <svg 
                    className={`w-4 h-4 transition-transform ${mobileSubmenuOpen === "All Sports" ? "rotate-180" : ""}`}
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                
                {/* All Sports Submenu */}
                {mobileSubmenuOpen === "All Sports" && (
                  <div className="pl-4 space-y-4 mt-4">
                    {categoryData["All Sports"].categories.map((category, index) => (
                      <div key={index} className="space-y-3">
                        {/* Category Heading with Arrow */}
                        <button
                          onClick={() => handleMobileCategory(category.title)}
                          className="flex w-full justify-between items-center text-left"
                        >
                          <h3 className="text-black font-['General_Sans:Medium',_sans-serif] text-[20px] font-medium leading-[99.95%] tracking-[-0.8px]">
                            {category.title}
                          </h3>
                          <svg 
                            className={`w-4 h-4 opacity-60 transition-transform ${mobileCategoryOpen === category.title ? "rotate-180" : ""}`}
                            fill="none" 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>
                        
                        {/* Category Sub-items - Only show when category is open */}
                        {mobileCategoryOpen === category.title && (
                          <div className="space-y-2 pl-4">
                            {category.items.map((item, itemIndex) => (
                              <button
                                key={itemIndex}
                                className="flex w-full justify-between items-center text-left py-2 opacity-80 hover:opacity-100 transition-opacity"
                                onClick={() => {
                                  // Handle item click - you can add navigation logic here
                                  console.log(`Clicked: ${item}`);
                                }}
                              >
                                <span className="text-black font-['General_Sans:Medium',_sans-serif] text-[16px] font-medium leading-[99.95%] tracking-[-0.64px]">
                                  {item}
                                </span>
                                
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Other Menu Items */}
              {[
                "Pickleball",
                "Paddle-Tennis", 
                "Fitness",
                "Apparel",
                "Accessories",
                "Associations & Affiliations",
                "Blogs"
              ].map((item, index) => (
                <button
                  key={index}
                  className="w-full flex justify-between items-center text-left py-4 border-b border-black/10 last:border-b-0"
                  onClick={() => {
                    // Handle navigation - you can add navigation logic here
                    console.log(`Clicked: ${item}`);
                    closeMobileMenu();
                  }}
                >
                  <span className="text-black font-[General Sans] text-base not-italic font-medium leading-[1.34931rem] tracking-[-0.04rem]">
                    {item}
                  </span>
                  <svg 
                    className="w-3 h-3 opacity-60"
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              ))}
            </div>

            {/* Mobile Actions - Fixed Footer */}
            <div className="px-6 py-4 border-t border-black/10 bg-gray-50/50 flex-shrink-0">
              <div className="flex items-center justify-center gap-6">
                <button className="flex items-center gap-2 py-2">
                  <Image
                    src="/search.svg"
                    alt="search"
                    width={18}
                    height={18}
                    className="w-[1.125rem] h-[1.125rem]"
                  />
                  <span className="text-black font-[General Sans] text-sm font-medium">Search</span>
                </button>
                {!loading && (
                  isSignedIn ? (
                    <div className="md:hidden flex flex-col gap-2">
                      <Link href="/profile" className="flex items-center gap-2 py-2">
                        <Image
                          src="/profile.svg"
                          alt="profile"
                          width={18}
                          height={18}
                          className="w-[1.125rem] h-[1.125rem]"
                        />
                        <span className="text-black font-[General Sans] text-sm font-medium">My Profile</span>
                      </Link>
                      <button
                        onClick={handleSignOut}
                        className="flex items-center gap-2 py-2 text-red-600 hover:opacity-70 transition-opacity"
                      >
                        <svg 
                          width="18" 
                          height="18" 
                          viewBox="0 0 24 24" 
                          fill="none" 
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-[1.125rem] h-[1.125rem]"
                        >
                          <path 
                            d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" 
                            stroke="currentColor" 
                            strokeWidth="2" 
                            strokeLinecap="round" 
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span className="text-red-600 font-[General Sans] text-sm font-medium">Sign Out</span>
                      </button>
                    </div>
                  ) : (
                    <Link 
                      href="/auth/sign-in" 
                      className="md:hidden flex items-center justify-center gap-2 py-3 bg-black text-white rounded-md hover:bg-gray-800 transition-colors"
                      onClick={closeMobileMenu}
                    >
                      <span className="text-white font-[General Sans] text-sm font-medium">Login</span>
                    </Link>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Navbar;
