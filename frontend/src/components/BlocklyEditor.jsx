import React, { forwardRef, useImperativeHandle, useState } from 'react';

// ⚠️ TS interface 제거 (JSX에서는 필요 없음)
// forwardRef 제네릭 <BlocklyEditorHandles, ...> 도 제거

const BlocklyEditor = forwardRef(({ onCodeChange }, ref) => {
  const [xml, setXml] = useState('<xml xmlns="https://developers.google.com/blockly/xml"></xml>');
  const [jsCode, setJsCode] = useState('// JS 코드');

  useImperativeHandle(ref, () => ({
    getXml: () => xml,
    getJsCode: () => jsCode,
    loadXml: (newXml) => setXml(newXml),
  }));

  return (
    <div className="w-full h-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500">
      Blockly Editor (Mock)
    </div>
  );
});

export default BlocklyEditor;
