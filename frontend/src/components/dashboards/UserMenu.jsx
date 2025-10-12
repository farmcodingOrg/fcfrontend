import React, { useState, useRef, useEffect } from "react";
import { LogoutIcon } from "../Icons";
import { logout } from "../../services/firebaseService";
import { db } from "../../services/firebaseService";
import { ref, set, get, remove, onValue } from "firebase/database";

export default function UserMenu({ user }) {
  const [isOpen, setIsOpen] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState("esp1"); 
  const [ipAddress, setIpAddress] = useState("");
  const [espIPs, setEspIPs] = useState({ esp1: "", esp2: "" });
  const [newIPs, setNewIPs] = useState({ esp1: "", esp2: "" });
  const [isSaving, setIsSaving] = useState(false);
  const menuRef = useRef(null);

  // 🔹 외부 클릭 시 드롭다운 닫기
  useEffect(() => {
    const closeOnClickOutside = (e) => {
      if (showRegisterModal || showResetModal) return;
      if (menuRef.current && !menuRef.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", closeOnClickOutside);
    return () => document.removeEventListener("mousedown", closeOnClickOutside);
  }, [showRegisterModal, showResetModal]);

  // 🔹 사용자 등록된 esp_ip 불러오기
  useEffect(() => {
    const loadRegisteredIPs = async () => {
      try {
        const snap = await get(ref(db, `users/${user.uid}/esp_ip`));
        if (snap.exists()) setEspIPs(snap.val());
      } catch (err) {
        console.error("❌ esp_ip 불러오기 실패:", err);
      }
    };
    if (showRegisterModal || showResetModal) loadRegisteredIPs();
  }, [showRegisterModal, showResetModal, user.uid]);

  // 🔹 실시간으로 devices/{esp}/ip 감시 (새 IP 자동 감지)
  useEffect(() => {
    const espList = ["esp1", "esp2"];
    const unsubscribes = espList.map((device) => {
      const ipRef = ref(db, `devices/${device}/ip`);
      return onValue(ipRef, (snap) => {
        if (snap.exists()) {
          const newIP = snap.val();
          setNewIPs((prev) => ({ ...prev, [device]: newIP }));
          console.log(`📡 ${device} 새 IP 감지됨 → ${newIP}`);
        } else {
          setNewIPs((prev) => ({ ...prev, [device]: "" }));
        }
      });
    });
    return () => unsubscribes.forEach((unsub) => unsub());
  }, []);

  // 🔹 기기 선택 시 IP 자동 입력
  const handleDeviceSelect = (device) => {
    setSelectedDevice(device);
    if (newIPs[device]) {
      setIpAddress(newIPs[device]);
    } else if (espIPs[device]) {
      setIpAddress(espIPs[device]);
    } else {
      setIpAddress("");
    }
  };

  // 🔹 등록 버튼
  const handleRegisterDevice = async () => {
    if (!selectedDevice) return alert("기기를 먼저 선택해주세요.");
    if (!ipAddress) return alert("IP 주소가 비어 있습니다.");
    setIsSaving(true);
    try {
      await set(ref(db, `users/${user.uid}/esp_ip/${selectedDevice}`), ipAddress);
      await remove(ref(db, `devices/${selectedDevice}`));
      setEspIPs((prev) => ({ ...prev, [selectedDevice]: ipAddress }));
      alert(`✅ ${selectedDevice.toUpperCase()} 등록 완료: ${ipAddress}`);
      setIpAddress("");
      setSelectedDevice("");
      setShowRegisterModal(false);
    } catch (err) {
      console.error("🚨 등록 오류:", err);
      alert("등록 중 오류가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  // 🔄 해제 버튼
  const handleResetDevice = async () => {
    if (!selectedDevice) return alert("해제할 기기를 먼저 선택해주세요.");
    setIsSaving(true);
    try {
      await set(ref(db, `users/${user.uid}/esp_ip/${selectedDevice}`), null);
      await set(ref(db, `users/${user.uid}/smartfarm/status/reset`), true);
      setTimeout(async () => {
        await set(ref(db, `users/${user.uid}/smartfarm/status/reset`), false);
      }, 3000);

      alert(`🔄 ${selectedDevice.toUpperCase()} 해제 및 리셋 명령 전송 완료`);
      setShowResetModal(false);
      setSelectedDevice("");
    } catch (err) {
      console.error("❌ 해제 실패:", err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      {/* 프로필 버튼 */}
      <button onClick={() => setIsOpen(!isOpen)}>
        <img
          src={user.photoURL || ""}
          alt="User"
          className="w-8 h-8 rounded-full border border-gray-300 dark:border-gray-600"
        />
      </button>

      {/* 드롭다운 */}
      {isOpen && (
        <div className="absolute top-12 right-0 bg-white dark:bg-gray-800 shadow-lg rounded-lg p-4 w-56 flex flex-col gap-3 z-50">
          <div className="border-b border-gray-200 dark:border-gray-700 pb-2 mb-2 text-sm">
            <p className="font-semibold text-gray-800 dark:text-gray-100">{user.displayName}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user.email}</p>
          </div>

          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-md bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
          >
            <LogoutIcon className="w-4 h-4" />
            로그아웃
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowRegisterModal(true);
            }}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-md text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition"
          >
            📡 기기 등록하기
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowResetModal(true);
            }}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-md text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 transition"
          >
            🔄 기기 등록 해제
          </button>
        </div>
      )}

      {/* 📡 등록 모달 */}
      {showRegisterModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 w-80 relative">
            <h3 className="text-lg font-bold mb-3 text-center text-gray-800 dark:text-gray-100">
              📡 기기 등록하기
            </h3>

            {/* ESP 선택 */}
            <div className="flex justify-center gap-4 mb-4">
              {["esp1", "esp2"].map((d) => (
                <button
                  key={d}
                  onClick={() => handleDeviceSelect(d)}
                  className={`px-4 py-2 rounded-lg font-semibold transition ${
                    selectedDevice === d
                      ? "bg-green-500 text-white"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200"
                  }`}
                >
                  {d.toUpperCase()}
                </button>
              ))}
            </div>

            {/* IP 정보 */}
            <div className="text-xs text-center text-gray-600 dark:text-gray-300 mb-2">
              <p>
                현재 등록: ESP1 → {espIPs.esp1 || "-"} / ESP2 → {espIPs.esp2 || "-"}
              </p>
              <p className="text-green-600">
                새 감지: ESP1 → {newIPs.esp1 || "-"} / ESP2 → {newIPs.esp2 || "-"}
              </p>
            </div>

            <input
              type="text"
              placeholder="예: 192.168.0.xxx"
              value={ipAddress}
              onChange={(e) => setIpAddress(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-md p-2 text-sm dark:bg-gray-700 dark:text-white"
            />

            <div className="flex justify-between mt-5">
              <button
                onClick={() => setShowRegisterModal(false)}
                className="px-4 py-2 bg-gray-300 dark:bg-gray-600 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition"
              >
                닫기
              </button>
              <button
                onClick={handleRegisterDevice}
                disabled={isSaving}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition disabled:opacity-60"
              >
                {isSaving ? "등록 중..." : "등록하기"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🔄 등록 해제 모달 (선택 포함) */}
      {showResetModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 w-80 relative">
            <h3 className="text-lg font-bold mb-3 text-center text-gray-800 dark:text-gray-100">
              🔄 기기 등록 해제
            </h3>

            {/* ESP 선택 */}
            <div className="flex justify-center gap-4 mb-4">
              {["esp1", "esp2"].map((d) => (
                <button
                  key={d}
                  onClick={() => setSelectedDevice(d)}
                  className={`px-4 py-2 rounded-lg font-semibold transition ${
                    selectedDevice === d
                      ? "bg-red-500 text-white"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200"
                  }`}
                >
                  {d.toUpperCase()}
                </button>
              ))}
            </div>

            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 text-center">
              선택된 기기(
              <strong>{selectedDevice ? selectedDevice.toUpperCase() : "미선택"}</strong>)를
              등록 해제하고 리셋 명령을 전송할까요?
            </p>

            <div className="flex justify-between mt-4">
              <button
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2 bg-gray-300 dark:bg-gray-600 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition"
              >
                취소
              </button>
              <button
                onClick={handleResetDevice}
                disabled={isSaving}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition disabled:opacity-60"
              >
                {isSaving ? "처리 중..." : "해제하기"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
