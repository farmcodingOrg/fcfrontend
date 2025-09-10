// 가상 상점 아이템
export const STORE_ITEMS = [
    {
      id: 'nutrient_pack_1',
      name: '영양제 팩',
      emoji: '💊',
      description: '즉시 25 XP',
      price: 30,
      effect: { type: 'INSTANT_XP', value: 25 },
    },
    {
      id: 'super_nutrient_1',
      name: '슈퍼 영양제',
      emoji: '✨',
      description: '다음 3번 도전과제 2배 XP',
      price: 50,
      effect: { type: 'XP_BOOST', value: 2, duration: 3 },
    },
    {
      id: 'xp_large',
      name: '농축 성장 촉진제',
      emoji: '🧪',
      description: '즉시 100 XP',
      price: 100,
      effect: { type: 'INSTANT_XP', value: 100 },
    },
  ];
  