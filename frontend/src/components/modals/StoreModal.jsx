import React, { useState } from "react";
import { CROPS, STORE_ITEMS, PHYSICAL_STORE_ITEMS } from "../../constants";
import { CoinIcon, WonIcon } from "../Icons"; // 경로는 프로젝트에 맞게 수정하세요

const StoreModal = ({ onClose, profile, onPurchaseCourse }) => {
  const [activeTab, setActiveTab] = useState("course");

  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col animate-fadeInUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 */}
        <header className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            🛒 상점
          </h3>
          <div className="flex items-center gap-2 font-semibold bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 px-3 py-1 rounded-full">
            <CoinIcon className="w-5 h-5" />
            <span>{profile.coins}</span>
          </div>
          <button
            onClick={onClose}
            className="px-3 py-1 text-sm rounded-md bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100 transition"
          >
            나가기
          </button>
        </header>

        {/* 탭 */}
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab("course")}
            className={`py-3 px-6 font-semibold transition-colors ${
              activeTab === "course"
                ? "text-blue-500 border-b-2 border-blue-500"
                : "text-gray-500 hover:text-blue-500"
            }`}
          >
            🌱 재배 코스
          </button>
          <button
            onClick={() => setActiveTab("game")}
            className={`py-3 px-6 font-semibold transition-colors ${
              activeTab === "game"
                ? "text-blue-500 border-b-2 border-blue-500"
                : "text-gray-500 hover:text-blue-500"
            }`}
          >
            🎮 부스터 아이템
          </button>
          <button
            onClick={() => setActiveTab("physical")}
            className={`py-3 px-6 font-semibold transition-colors ${
              activeTab === "physical"
                ? "text-blue-500 border-b-2 border-blue-500"
                : "text-gray-500 hover:text-blue-500"
            }`}
          >
            🛍️ 장비/소모품
          </button>
        </div>

        {/* 콘텐츠 */}
        <div className="p-6 overflow-y-auto">
          {/* === 재배 코스 === */}
          {activeTab === "course" && (
            <>
              <p className="text-center mb-6 text-gray-600 dark:text-gray-300">
                재배 코스를 구매하여 집에서 직접 식물을 키워보세요! 코스에는
                씨앗 키트 배송과 1개월 디지털 가이드가 포함됩니다.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {CROPS.map((crop) => {
                  const isLocked = profile.level < crop.unlockLevel;
                  const isCurrentCrop = profile.currentCrop === crop.id;
                  const canPurchase = !profile.currentCrop && !isLocked;

                  return (
                    <div
                      key={crop.id}
                      className={`p-4 rounded-lg border border-gray-200 dark:border-gray-700 flex flex-col bg-gray-50 dark:bg-gray-800 relative ${
                        isLocked ? "opacity-60" : ""
                      }`}
                    >
                      {isLocked && (
                        <div className="absolute top-2 right-2 bg-gray-500 text-white text-xs font-bold px-2 py-1 rounded-full z-10">
                          레벨 {crop.unlockLevel} 필요
                        </div>
                      )}
                      <img
                        src={crop.image}
                        alt={crop.name}
                        className="w-full h-32 object-cover rounded-md mb-4"
                      />
                      <h4 className="text-xl font-bold mb-1 text-white">
                        {crop.emoji} {crop.name}
                      </h4>
                      <p className="text-sm text-gray-400 flex-grow mb-4">
                        {crop.description}
                      </p>

                      <div className="mt-auto space-y-2">
                        <div className="text-center bg-gray-100 dark:bg-gray-700 rounded-md py-2 flex items-center justify-center gap-2">
                          <WonIcon className="w-5 h-5" />
                          <span className="text-lg font-bold text-gray-900 dark:text-white">
                            {crop.price_krw}
                          </span>
                        </div>
                        <button
                          onClick={() => {onPurchaseCourse(crop.id); onClose()}}
                          disabled={!canPurchase}
                          className="px-3 py-2 rounded-md font-semibold w-full bg-blue-500 text-white hover:bg-blue-600 transition disabled:opacity-50"
                        >
                          {isCurrentCrop
                            ? "재배 중"
                            : profile.currentCrop
                            ? "다른 작물 재배 중"
                            : "코스 구매하기"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* === 게임 아이템 === */}
          {activeTab === "game" && (
            <>
              <p className="text-center mb-6 text-gray-600 dark:text-gray-300">
                도전과제를 완료하고 얻은 코인으로 농장 성장에 도움이 되는 아이템을 구매해보세요!
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {STORE_ITEMS.map((item) => {
                  const canAfford = profile.coins >= item.price;
                  const isBoostActive =
                    item.effect.type === "XP_BOOST" &&
                    !!profile.activeBoosts?.xpMultiplier;

                  return (
                    <div
                      key={item.id}
                      className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 flex flex-col bg-gray-50 dark:bg-gray-800"
                    >
                      <div className="text-5xl mb-3 text-center text-white">
                        {item.emoji}
                      </div>
                      <h4 className="text-xl font-bold mb-1 text-center text-white">
                        {item.name}
                      </h4>
                      <p className="text-sm text-gray-400 text-center flex-grow mb-4">
                        {item.description}
                      </p>

                      <button
                        onClick={() => onPurchase(item.id)}
                        disabled={!canAfford || isBoostActive}
                        className="px-3 py-2 rounded-md font-semibold w-full bg-blue-500 text-white hover:bg-blue-600 transition flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        <CoinIcon className="w-5 h-5" />
                        {isBoostActive && item.effect.type === "XP_BOOST"
                          ? "부스터 활성 중"
                          : `${item.price} 코인`}
                      </button>
                      {!canAfford && (
                        <p className="text-xs text-red-500 text-center mt-2">
                          코인이 부족합니다.
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* === 실제 장비 === */}
          {activeTab === "physical" && (
            <>
              <p className="text-center mb-6 text-gray-600 dark:text-gray-300">
                실제 스마트팜 장비나 소모품을 코인으로 저렴하게 구매 신청하거나, 현금가 정보를 확인해보세요.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {PHYSICAL_STORE_ITEMS.map((item) => {
                  const canAfford = profile.coins >= item.coinPrice;
                  return (
                    <div
                      key={item.id}
                      className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 flex flex-col bg-gray-50 dark:bg-gray-800 relative"
                    >
                      <div className="absolute top-2 right-2 bg-emerald-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                        코인 특별가
                      </div>
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-32 object-cover rounded-md mb-4"
                      />
                      <h4 className="text-xl font-bold mb-1 text-white">
                        {item.emoji} {item.name}
                      </h4>
                      <p className="text-sm text-gray-400 flex-grow mb-4">
                        {item.description}
                      </p>

                      <div className="mt-auto space-y-2">
                        <div className="text-center bg-gray-100 dark:bg-gray-700 rounded-md py-2 flex items-center justify-center gap-2">
                          <WonIcon className="w-5 h-5 text-white" />
                          <span className="text-lg font-bold text-white">
                            {item.price}
                          </span>
                        </div>
                        <button
                          onClick={() => onPurchase(item.id)}
                          disabled={!canAfford}
                          className="px-3 py-2 rounded-md font-semibold w-full bg-blue-500 text-white hover:bg-blue-600 transition flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          <CoinIcon className="w-5 h-5" />
                          {item.coinPrice} 코인으로 구매 신청
                        </button>
                        {!canAfford && (
                          <p className="text-xs text-red-500 text-center mt-2">
                            코인이 부족합니다.
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default StoreModal;
