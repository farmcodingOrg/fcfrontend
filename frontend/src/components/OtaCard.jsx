import React, { useState } from "react";

export default function OtaCard({ addEventLog, showAlert }) {
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);

  const handleUpload = () => {
    if (!file) {
      showAlert("펌웨어 파일을 선택해주세요.", "info");
      return;
    }
    addEventLog("펌웨어 업로드 시작", "🛰️");
    setProgress(100);
    setTimeout(() => {
      showAlert("업로드 완료!", "success");
      addEventLog("펌웨어 업로드 완료", "✅");
    }, 1000);
  };

  return (
    <div className="card p-4">
      <h3 className="card-title">🛰️ 펌웨어 업데이트</h3>
      <input type="file" accept=".bin" onChange={(e) => setFile(e.target.files?.[0] || null)} className="file-input" />
      <button onClick={handleUpload} className="btn-primary w-full mt-3">업데이트 시작</button>
      {progress > 0 && <div className="mt-2">진행률: {progress}%</div>}
    </div>
  );
}
