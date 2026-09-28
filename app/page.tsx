"use client";
import Navbar from '../components/Navbar'
import { Anton } from "next/font/google";

const anton = Anton({ subsets: ["latin"], weight: ["400"] });

export default function Home() {
  function handleClick() {
    console.log("Button wurde geklickt!");
  }

  return (
    <div>
      <Navbar />
      <div className="relative w-full">
        <a href="/collections">
          <img src="/Home/Hero.jpg" className="w-full h-auto" />
        </a>
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4 text-white">
          <div className={`text-6xl md:text-8xl lg:text-[90px] leading-none uppercase text-white ${anton.className}`}>
            Studio Motion
          </div>
          <div className="text-white">Sweatsuit? No. The fashion of tomorrow.</div>
          <a href="/collections">
            <button onClick={handleClick} className="text-black bg-white hover:bg-gray-200 px-4 py-2 rounded-4xl">shopen</button>
         </a>
          
        </div>
      </div>
    </div>
  );
}
