import React, { useEffect, useRef, useImperativeHandle, forwardRef } from "react";

import * as Blockly from "blockly/core";
import "blockly/blocks";
import { javascriptGenerator } from "blockly/javascript";
import * as ko from "blockly/msg/ko";   // ⭐ default 아님! named export 전체 import

// 한국어 메시지 등록
Blockly.setLocale(ko);


/* ========= 커스텀 블록 정의 ========= */
const defineCustomBlocks = () => {
  if (Blockly.Blocks["controls_pump"]) return; // 중복 방지

  Blockly.defineBlocksWithJsonArray([
    {
      type: "controls_pump",
      message0: "💧 펌프 %1",
      args0: [
        {
          type: "field_dropdown",
          name: "STATE",
          options: [
            ["켜기", "ON"],
            ["끄기", "OFF"],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: 230,
      tooltip: "펌프를 켜거나 끕니다.",
    },
    {
      type: "controls_led",
      message0: "💡 LED %1",
      args0: [
        {
          type: "field_dropdown",
          name: "STATE",
          options: [
            ["켜기", "ON"],
            ["끄기", "OFF"],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: 65,
      tooltip: "LED를 켜거나 끕니다.",
    },
    {
      type: "controls_fan",
      message0: "💨 환풍기 %1",
      args0: [
        {
          type: "field_dropdown",
          name: "STATE",
          options: [
            ["켜기", "ON"],
            ["끄기", "OFF"],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: 210,
      tooltip: "환풍기를 켜거나 끕니다.",
    },
    {
      type: "controls_flap",
      message0: "🪟 환기창 %1",
      args0: [
        {
          type: "field_dropdown",
          name: "STATE",
          options: [
            ["열기", "OPEN"],
            ["닫기", "CLOSE"],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: 120,
      tooltip: "환기창을 열거나 닫습니다.",
    },
    {
      type: "wait_seconds",
      message0: "⏱️ %1 초 기다리기",
      args0: [{ type: "input_value", name: "SECONDS", check: "Number" }],
      previousStatement: null,
      nextStatement: null,
      colour: 50,
      tooltip: "지정된 시간(초)만큼 실행을 중지합니다.",
    },
  ]);

  // ===== JS Generator 등록 =====
  javascriptGenerator.forBlock["controls_pump"] = (block) => {
    const state = block.getFieldValue("STATE").toLowerCase();
    return `// 펌프 ${state}\n`;
  };

  javascriptGenerator.forBlock["controls_led"] = (block) => {
    const state = block.getFieldValue("STATE").toLowerCase();
    return `// LED ${state}\n`;
  };

  javascriptGenerator.forBlock["controls_fan"] = (block) => {
    const state = block.getFieldValue("STATE").toLowerCase();
    return `// 환풍기 ${state}\n`;
  };

  javascriptGenerator.forBlock["controls_flap"] = (block) => {
    const state = block.getFieldValue("STATE").toLowerCase();
    return `// 환기창 ${state}\n`;
  };

  javascriptGenerator.forBlock["wait_seconds"] = (block) => {
    const seconds =
      javascriptGenerator.valueToCode(
        block,
        "SECONDS",
        javascriptGenerator.ORDER_ATOMIC
      ) || 0;
    return `// ${seconds}초 대기\n`;
  };
};

/* ========= 툴박스 XML ========= */
const toolboxXml = `
  <xml id="toolbox" style="display: none">
    <category name="🌱 팜 제어" colour="#5B80A5">
      <block type="controls_pump"></block>
      <block type="controls_led"></block>
      <block type="controls_fan"></block>
      <block type="controls_flap"></block>
    </category>
    <category name="⚙️ 논리" colour="%{BKY_LOGIC_HUE}">
      <block type="controls_if"></block>
      <block type="logic_compare"></block>
      <block type="logic_operation"></block>
      <block type="logic_negate"></block>
      <block type="logic_boolean"></block>
      <block type="logic_ternary"></block>
    </category>
    <category name="🔁 반복 &amp; 시간" colour="%{BKY_LOOPS_HUE}">
      <block type="controls_repeat_ext">
        <value name="TIMES">
          <shadow type="math_number"><field name="NUM">5</field></shadow>
        </value>
      </block>
      <block type="controls_whileUntil"></block>
      <block type="controls_flow_statements"></block>
      <block type="wait_seconds"></block>
    </category>
    <category name="🧮 수학" colour="%{BKY_MATH_HUE}">
      <block type="math_number"><field name="NUM">0</field></block>
      <block type="math_arithmetic"></block>
    </category>
    <category name="📝 텍스트" colour="%{BKY_TEXTS_HUE}">
      <block type="text"></block>
    </category>
    <category name="📦 변수" colour="%{BKY_VARIABLES_HUE}" custom="VARIABLE"></category>
  </xml>
`;

/* ========= 컴포넌트 ========= */
const BlocklyWorkspace = forwardRef(({ onCodeChange }, ref) => {
  const blocklyDiv = useRef(null);
  const workspace = useRef(null);

  useEffect(() => {
    if (!blocklyDiv.current) return;

    defineCustomBlocks();

    workspace.current = Blockly.inject(blocklyDiv.current, {
      toolbox: toolboxXml,
      scrollbars: true,
      trashcan: true,
      renderer: "zelos",
      theme: Blockly.Themes.Zelos,
    });

    const handleChange = () => {
      if (workspace.current) {
        const code = javascriptGenerator.workspaceToCode(workspace.current);
        onCodeChange(code);
      }
    };

    workspace.current.addChangeListener(handleChange);

    return () => {
      workspace.current && workspace.current.dispose();
    };
  }, [onCodeChange]);

  useImperativeHandle(ref, () => ({
    getJsCode: () =>
      workspace.current
        ? javascriptGenerator.workspaceToCode(workspace.current)
        : "",
    getXml: () => {
      if (!workspace.current) return "";
      const xml = Blockly.Xml.workspaceToDom(workspace.current);
      const serializer = new XMLSerializer();
      return serializer.serializeToString(xml);
    },
    loadXml: (xmlText) => {
      if (!workspace.current) return false;
      try {
        workspace.current.clear();
        if (xmlText) {
          const xml = Blockly.Xml.textToDom(xmlText);
          Blockly.Xml.domToWorkspace(xml, workspace.current);
        }
        return true;
      } catch (e) {
        console.error("XML 로드 실패:", e);
        return false;
      }
    },
  }));

  return (
    <div
      id="blockly-editor-wrapper"
      className="w-full h-full bg-gray-900 rounded-lg p-4"
    >
      <div ref={blocklyDiv} className="w-full h-full" />
    </div>
  );
});

export default BlocklyWorkspace;
