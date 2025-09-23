import React, { useState, useRef, useEffect } from "react";
import { LogoutIcon } from "../Icons";
import { logout } from "../../services/firebaseService";

export default function UserMenu({ user }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const closeOnClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", closeOnClickOutside);
    return () => document.removeEventListener("mousedown", closeOnClickOutside);
  }, []);

  return (
    <div className="relative" ref={menuRef}>
      <button onClick={() => setIsOpen(!isOpen)}>
        <img src={user.photoURL || ""} alt="User" className="w-8 h-8 rounded-full" />
      </button>
      {isOpen && (
        <div className="absolute top-12 right-0 bg-white dark:bg-gray-800 shadow-lg rounded-lg p-2 w-48">
          <p className="font-semibold">{user.displayName}</p>
          <p className="text-xs text-gray-500">{user.email}</p>
          <button onClick={logout} className="btn-secondary w-full mt-2 flex items-center gap-2">
            <LogoutIcon className="w-4 h-4" /> 로그아웃
          </button>
        </div>
      )}
    </div>
  );
}
