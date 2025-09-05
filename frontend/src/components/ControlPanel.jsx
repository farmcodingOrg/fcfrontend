import React from 'react';
import { HelpCircleIcon, SettingsIcon, BrainCircuitIcon, CoinIcon, ShieldCheckIcon } from './Icons';

const ControlPanel = ({ onCommand, onRunCode, onOpenModal, onStartTutorial, latestStatus, eventLogs, isAdmin }) => {
  const pumpOn = latestStatus.pump_status === 'ON';
  const ledOn = latestStatus.led_status === 'ON';
  return (
    <div id="control-panel-card" className="card">
      <div className="flex justify-between items-center mb-4">
        <h3 className="card-title">👆 제어판</h3>
        <button onClick={onStartTutorial}><HelpCircleIcon /></button>
        <button onClick={() => onOpenModal('settings')}><SettingsIcon /></button>
      </div>
      <button onClick={() => onOpenModal('ai')} className="btn-primary">AI 농부</button>
      <button onClick={onRunCode} className="btn-primary">🤖 코드 실행</button>
      <button onClick={() => onCommand(pumpOn ? 'pump_off' : 'pump_on')} className="btn-secondary">{pumpOn ? '펌프 끄기' : '펌프 켜기'}</button>
      <button onClick={() => onCommand(ledOn ? 'led_off' : 'led_on')} className="btn-secondary">{ledOn ? 'LED 끄기' : 'LED 켜기'}</button>
      {isAdmin && <button onClick={() => onOpenModal('admin')} className="btn-secondary"><ShieldCheckIcon /> 관리자</button>}
    </div>
  );
};

export default ControlPanel;
