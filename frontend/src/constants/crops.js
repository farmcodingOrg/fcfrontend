
import lettuceImg from '../assets/lettuce.png';
import strawberryImg from '../assets/strawberry.png';
import tomatoImg from '../assets/tomato.png';

// 작물 정보
export const CROPS = [
    { id: 'lettuce', name: '상추', emoji: '🥬', unlockLevel: 1, description: '기본 작물', harvestTime: '약 30일', price_krw: '월 ₩12,000', image: lettuceImg },
    { id: 'tomato', name: '토마토', emoji: '🍅', unlockLevel: 2, description: '온도 관리가 중요한 토마토', harvestTime: '약 60일', price_krw: '월 ₩15,000', image: tomatoImg },
    { id: 'strawberry', name: '딸기', emoji: '🍓', unlockLevel: 4, description: '섬세한 물 조절이 필요한 딸기', harvestTime: '약 45일', price_krw: '월 ₩18,000', image: strawberryImg },
  ];
  