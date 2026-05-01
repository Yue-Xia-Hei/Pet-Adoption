import { Link, useLocation } from 'react-router-dom';

export default function BottomNav() {
  const location = useLocation();
  const path = location.pathname;
  const isHome = path === '/';

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-50 rounded-t-[3rem] bg-[#fff8f6]/80 backdrop-blur-xl shadow-[0_-4px_24px_rgba(156,70,0,0.06)] border-t border-orange-100/20">
      <div className="flex justify-around items-center px-4 pb-6 pt-3 max-w-md mx-auto">
        <Link
          to="/"
          className={`flex flex-col items-center justify-center active:scale-90 duration-200 ${
            isHome ? 'bg-[#fff1eb] text-[#9c4600] rounded-full px-5 py-1.5' : 'text-stone-400 hover:text-[#9c4600]'
          }`}
        >
          <span className="material-symbols-outlined mb-1" style={{ fontVariationSettings: isHome ? "'FILL' 1" : "'FILL' 0" }}>home</span>
          <span className="text-[11px] font-medium tracking-wider">首页</span>
        </Link>
        <Link
          to="/discover"
          className={`flex flex-col items-center justify-center active:scale-90 duration-200 ${
            path === '/discover' ? 'bg-[#fff1eb] text-[#9c4600] rounded-full px-5 py-1.5' : 'text-stone-400 hover:text-[#9c4600]'
          }`}
        >
          <span className="material-symbols-outlined mb-1" style={{ fontVariationSettings: path === '/discover' ? "'FILL' 1" : "'FILL' 0" }}>search</span>
          <span className="text-[11px] font-bold tracking-wider">发现</span>
        </Link>
        <Link
          to="/applications"
          className={`flex flex-col items-center justify-center active:scale-90 duration-200 ${
            path === '/applications' ? 'bg-[#fff1eb] text-[#9c4600] rounded-full px-5 py-1.5' : 'text-stone-400 hover:text-[#9c4600]'
          }`}
        >
          <span className="material-symbols-outlined mb-1" style={{ fontVariationSettings: path === '/applications' ? "'FILL' 1" : "'FILL' 0" }}>description</span>
          <span className="text-[11px] font-medium tracking-wider">申请</span>
        </Link>
        <Link
          to="/profile"
          className={`flex flex-col items-center justify-center active:scale-90 duration-200 ${
            path === '/profile' ? 'bg-[#fff1eb] text-[#9c4600] rounded-full px-5 py-1.5' : 'text-stone-400 hover:text-[#9c4600]'
          }`}
        >
          <span className="material-symbols-outlined mb-1" style={{ fontVariationSettings: path === '/profile' ? "'FILL' 1" : "'FILL' 0" }}>person</span>
          <span className="text-[11px] font-medium tracking-wider">我的</span>
        </Link>
      </div>
    </nav>
  );
}
