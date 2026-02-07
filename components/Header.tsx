import React from 'react';
import { Camera, LogOut, ShieldCheck, User as UserIcon } from 'lucide-react';
import { User } from '../types';

interface HeaderProps {
  user?: User | null;
  onLogout?: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, onLogout }) => {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-brand-600 p-2 rounded-lg">
            <Camera className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 leading-none">NA Studio & Mobile</h1>
            <p className="text-xs text-slate-500 font-medium tracking-wide mt-0.5">PASSPORT PHOTO PRO</p>
          </div>
        </div>

        {user && onLogout && (
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-semibold text-slate-900 flex items-center gap-1">
                {user.role === 'admin' ? <ShieldCheck className="w-3 h-3 text-brand-600" /> : <UserIcon className="w-3 h-3 text-slate-500" />}
                {user.username}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold bg-slate-100 px-1.5 rounded-full">
                {user.role}
              </span>
            </div>
            <button
              onClick={onLogout}
              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;