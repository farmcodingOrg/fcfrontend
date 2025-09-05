import React, { useState, useEffect, useCallback } from 'react';
import { CROPS, DEFAULT_PROFILE } from '../../constants';

// 목 데이터
const MOCK_PURCHASE_HISTORY_USER1 = [
  { purchaseId: 'ph1', timestamp: Date.now() - 2 * 86400000, itemName: '영양제 팩', itemEmoji: '💊', coinPrice: 30 },
  { purchaseId: 'ph2', timestamp: Date.now() - 5 * 86400000, itemName: '슈퍼 영양제', itemEmoji: '✨', coinPrice: 50 },
];
const MOCK_PURCHASE_HISTORY_USER3 = [
  { purchaseId: 'ph3', timestamp: Date.now() - 1 * 86400000, itemName: 'LED 전구', itemEmoji: '💡', coinPrice: 1000 },
  { purchaseId: 'ph4', timestamp: Date.now() - 10 * 86400000, itemName: '성장 촉진제', itemEmoji: '🧪', coinPrice: 100 },
];
const MOCK_USERS = [
  { uid: 'mock1', displayName: '김철수', email: 'kim@example.com', photoURL: `https://ui-avatars.com/api/?name=김철수&background=random`,
    profile: { ...DEFAULT_PROFILE, level: 5, xp: 50, coins: 120, currentCrop: 'tomato' }, purchaseHistory: MOCK_PURCHASE_HISTORY_USER1 },
  { uid: 'mock2', displayName: '이영희', email: 'lee@example.com', photoURL: `https://ui-avatars.com/api/?name=이영희&background=random`,
    profile: { ...DEFAULT_PROFILE, level: 3, xp: 80, coins: 75, currentCrop: 'strawberry' }, purchaseHistory: [] },
  { uid: 'mock3', displayName: '박민준', email: 'park@example.com', photoURL: `https://ui-avatars.com/api/?name=박민준&background=random`,
    profile: { ...DEFAULT_PROFILE, level: 8, xp: 10, coins: 300, currentCrop: 'bell_pepper' }, purchaseHistory: MOCK_PURCHASE_HISTORY_USER3 },
];
const MOCK_APPROVAL_REQUESTS = [
  { requestId: 'req1', uid: 'mock1', displayName: '김철수', requestedCropId: 'tomato', requestTimestamp: Date.now() - 3600000 },
  { requestId: 'req2', uid: 'mock2', displayName: '이영희', requestedCropId: 'strawberry', requestTimestamp: Date.now() - 86400000 },
];

const AdminModal = ({ onClose, db, showAlert }) => {
  const [users, setUsers] = useState([]);
  const [approvalRequests, setApprovalRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [filter, setFilter] = useState('');
  const [adminTab, setAdminTab] = useState('users');
  const [selectedUserTab, setSelectedUserTab] = useState('edit');

  // 🔹 데이터 불러오기
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    if (!db) { // Mock Mode
      setUsers(MOCK_USERS.sort((a, b) => b.profile.level - a.profile.level));
      setApprovalRequests(MOCK_APPROVAL_REQUESTS);
      setIsLoading(false);
      return;
    }
    try {
      // TODO: Firebase 연동 시 user/requests 데이터 fetch
      setUsers([]);
      setApprovalRequests([]);
    } catch (error) {
      console.error("Error fetching data:", error);
      showAlert("데이터 불러오기 실패", "danger");
    } finally {
      setIsLoading(false);
    }
  }, [db, showAlert]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // 🔹 유저 선택
  const handleUserSelect = (user) => {
    setSelectedUser(user);
    setEditForm({
      level: user.profile.level,
      xp: user.profile.xp,
      coins: user.profile.coins,
    });
    setSelectedUserTab('edit');
  };

  // 🔹 폼 입력 변경
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: Number(value) }));
  };

  // 🔹 저장
  const handleSaveChanges = async () => {
    if (!selectedUser) return;
    if (!db) {
      showAlert(`(목 모드) ${selectedUser.displayName}님의 프로필 업데이트 완료`, "success");
      const updatedUser = { ...selectedUser, profile: { ...selectedUser.profile, ...editForm }};
      setUsers(prev => prev.map(u => u.uid === updatedUser.uid ? updatedUser : u));
      setSelectedUser(updatedUser);
      return;
    }
    try {
      // TODO: Firebase update code
    } catch (error) {
      console.error("Error updating profile:", error);
      showAlert("프로필 업데이트 실패", "danger");
    }
  };

  // 🔹 승인 / 거절
  const handleApprove = (requestId) => {
    const req = approvalRequests.find(r => r.requestId === requestId);
    if (!req) return;
    const crop = CROPS.find(c => c.id === req.requestedCropId);
    showAlert(`${req.displayName}님의 ${crop?.name} 재배 신청 승인`, "success");
    setApprovalRequests(prev => prev.filter(r => r.requestId !== requestId));
  };
  const handleReject = (requestId) => {
    const req = approvalRequests.find(r => r.requestId === requestId);
    if (!req) return;
    const crop = CROPS.find(c => c.id === req.requestedCropId);
    showAlert(`${req.displayName}님의 ${crop?.name} 재배 신청 거절`, "info");
    setApprovalRequests(prev => prev.filter(r => r.requestId !== requestId));
  };

  const filteredUsers = users.filter(u =>
    u.displayName?.toLowerCase().includes(filter.toLowerCase()) ||
    u.email?.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-light-panel dark:bg-dark-panel rounded-xl shadow-2xl w-full max-w-5xl h-[80vh] flex flex-col animate-fadeInUp"
        onClick={(e) => e.stopPropagation()}>
        
        {/* Header */}
        <header className="flex justify-between items-center p-4 border-b border-light-border dark:border-dark-border">
          <h2 className="text-xl font-bold">🛡️ 관리자 패널</h2>
          <button onClick={onClose} className="text-2xl">&times;</button>
        </header>

        {/* Tabs */}
        <div className="flex border-b">
          <button onClick={() => setAdminTab('users')} className={`px-4 py-2 ${adminTab === 'users' && 'border-b-2 border-primary font-bold'}`}>
            사용자 관리
          </button>
          <button onClick={() => setAdminTab('approvals')} className={`px-4 py-2 ${adminTab === 'approvals' && 'border-b-2 border-primary font-bold'}`}>
            승인 요청
          </button>
        </div>

        {/* Content */}
        <div className="flex-grow overflow-y-auto p-4">
          {isLoading ? (
            <p>로딩 중...</p>
          ) : adminTab === 'users' ? (
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-1">
                <input type="text" placeholder="검색..." className="form-input w-full mb-3"
                  value={filter} onChange={e => setFilter(e.target.value)} />
                <ul className="space-y-2">
                  {filteredUsers.map(user => (
                    <li key={user.uid} className={`p-2 rounded cursor-pointer ${selectedUser?.uid === user.uid ? 'bg-primary/20' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                      onClick={() => handleUserSelect(user)}>
                      <img src={user.photoURL} alt="avatar" className="w-6 h-6 inline-block rounded-full mr-2" />
                      {user.displayName} (Lv.{user.profile.level})
                    </li>
                  ))}
                </ul>
              </div>
              <div className="col-span-2 p-4 border-l">
                {selectedUser ? (
                  <div>
                    <h3 className="font-bold mb-3">{selectedUser.displayName} 편집</h3>
                    <label className="block mb-2">레벨:
                      <input type="number" name="level" value={editForm.level} onChange={handleFormChange} className="form-input w-24 ml-2" />
                    </label>
                    <label className="block mb-2">XP:
                      <input type="number" name="xp" value={editForm.xp} onChange={handleFormChange} className="form-input w-24 ml-2" />
                    </label>
                    <label className="block mb-2">코인:
                      <input type="number" name="coins" value={editForm.coins} onChange={handleFormChange} className="form-input w-24 ml-2" />
                    </label>
                    <button onClick={handleSaveChanges} className="btn-primary mt-4">저장</button>
                  </div>
                ) : <p>사용자를 선택하세요.</p>}
              </div>
            </div>
          ) : (
            <div>
              <h3 className="font-bold mb-3">승인 요청 목록</h3>
              <ul className="space-y-3">
                {approvalRequests.map(req => {
                  const crop = CROPS.find(c => c.id === req.requestedCropId);
                  return (
                    <li key={req.requestId} className="p-3 bg-gray-100 dark:bg-gray-700 rounded-lg flex justify-between items-center">
                      <div>
                        <p>{req.displayName} - {crop?.name}</p>
                        <p className="text-xs text-gray-500">{new Date(req.requestTimestamp).toLocaleString()}</p>
                      </div>
                      <div className="space-x-2">
                        <button onClick={() => handleApprove(req.requestId)} className="btn-primary">승인</button>
                        <button onClick={() => handleReject(req.requestId)} className="btn-secondary">거절</button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminModal;