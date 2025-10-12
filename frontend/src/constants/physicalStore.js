import extraLedImg from '../assets/extraLed.png';
import pHTestKitImg from '../assets/pHtestKit.png';
import premiumEnergyImg from '../assets/premiumEnergy.png';

// 실제 상품 아이템
export const PHYSICAL_STORE_ITEMS = [
    {
      id: 'real_nutrient_1',
      name: '프리미엄 식물 영양제',
      emoji: '🌿',
      description: '실제 고농축 영양제',
      image: premiumEnergyImg,
      price: '₩5,000',
      coinPrice: 450,
    },
    {
      id: 'real_ph_kit_1',
      name: '토양 pH 테스트 키트',
      emoji: '🧪',
      description: '토양 산성도 측정',
      image: pHTestKitImg,
      price: '₩8,000',
      coinPrice: 700,
    },
    {
      id: 'real_led_1',
      name: '식물 성장용 LED 전구',
      emoji: '💡',
      description: '실내 식물 성장용',
      image: extraLedImg,
      price: '₩12,000',
      coinPrice: 1000,
    },
  ];
  