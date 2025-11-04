import React, { useEffect, useRef, useImperativeHandle, forwardRef } from "react";

import * as Blockly from "blockly/core";
import "blockly/blocks";
import { javascriptGenerator } from "blockly/javascript";
import * as ko from "blockly/msg/ko";   // ⭐ default 아님! named export 전체 import



const DarkTheme = Blockly.Theme.defineTheme("darkTheme", {
  base: Blockly.Themes.Zelos, // Zelos 기반으로 유지
  componentStyles: {
    workspaceBackgroundColour: "#1f2937", // bg-gray-800
    toolboxBackgroundColour: "#374151",   // 더 어두운 톤 (bg-gray-900)
    toolboxForegroundColour: "#f9fafb",   // 글씨 흰색
    flyoutBackgroundColour: "#1f2937",
    flyoutForegroundColour: "#f9fafb",
    flyoutOpacity: 1,
    scrollbarColour: "#4b5563",           // 회색 스크롤바
    insertionMarkerColour: "#60a5fa",     // 파란색 포커스
    insertionMarkerOpacity: 0.7,
    cursorColour: "#f59e0b",              // 주황색 커서
    markerColour: "#10b981",              // 초록색 마커
  },
});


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
  /* ========= JS Generator 등록 ========= */

// --- LED 제어 ---
javascriptGenerator.forBlock["controls_led"] = (block) => {
  const state = block.getFieldValue("STATE");
  if (state === "ON") {
    return `await uploadCodeToFirebase("led_on");\n`;
  } else {
    return `await uploadCodeToFirebase("led_off");\n`;
  }
};

// --- 펌프 제어 ---
javascriptGenerator.forBlock["controls_pump"] = (block) => {
  const state = block.getFieldValue("STATE");
  if (state === "ON") {
    return `await uploadCodeToFirebase("pump_on");\n`;
  } else {
    return `await uploadCodeToFirebase("pump_off");\n`;
  }
};

// --- 환풍기 제어 ---
javascriptGenerator.forBlock["controls_fan"] = (block) => {
  const state = block.getFieldValue("STATE");
  if (state === "ON") {
    return `await uploadCodeToFirebase("fan_on");\n`;
  } else {
    return `await uploadCodeToFirebase("fan_off");\n`;
  }
};

// --- 환기창 제어 ---
javascriptGenerator.forBlock["controls_flap"] = (block) => {
  const state = block.getFieldValue("STATE");
  if (state === "OPEN") {
    return `await uploadCodeToFirebase("flap_open");\n`;
  } else {
    return `await uploadCodeToFirebase("flap_close");\n`;
  }
};

// --- 초 기다리기 ---
javascriptGenerator.forBlock["wait_seconds"] = (block) => {
  const seconds =
    javascriptGenerator.valueToCode(
      block,
      "SECONDS",
      javascriptGenerator.ORDER_ATOMIC
    ) || 0;

  return `await new Promise(resolve => setTimeout(resolve, ${seconds} * 1000));\n`;
};


// --- 반복문 ---
javascriptGenerator.forBlock["controls_repeat_ext"] = (block) => {
  const repeats =
    javascriptGenerator.valueToCode(block, "TIMES", javascriptGenerator.ORDER_ASSIGNMENT) ||
    block.getFieldValue("TIMES") ||
    0;
  const branch = javascriptGenerator.statementToCode(block, "DO");
  return `for (let i = 0; i < ${repeats}; i++) {\n${branch}}\n`;
};

// --- while/until ---
javascriptGenerator.forBlock["controls_whileUntil"] = (block) => {
  const until = block.getFieldValue("MODE") === "UNTIL";
  const condition =
    javascriptGenerator.valueToCode(block, "BOOL", javascriptGenerator.ORDER_NONE) || "false";
  const branch = javascriptGenerator.statementToCode(block, "DO");
  return `while (${until ? "!" : ""}(${condition})) {\n${branch}}\n`;
};

// --- if 조건 ---
javascriptGenerator.forBlock["controls_if"] = (block) => {
  let n = 0;
  let code = "";
  do {
    const condition =
      javascriptGenerator.valueToCode(block, "IF" + n, javascriptGenerator.ORDER_NONE) || "false";
    const branch = javascriptGenerator.statementToCode(block, "DO" + n);
    code += (n === 0 ? "if" : "else if") + ` (${condition}) {\n${branch}}\n`;
    n++;
  } while (block.getInput("IF" + n));

  if (block.getInput("ELSE")) {
    const branch = javascriptGenerator.statementToCode(block, "ELSE");
    code += `else {\n${branch}}\n`;
  }
  return code;
};

// --- 숫자 ---
javascriptGenerator.forBlock["math_number"] = (block) => {
  const num = parseFloat(block.getFieldValue("NUM"));
  return [num, javascriptGenerator.ORDER_ATOMIC];
};

// --- 논리 값 (true/false) ---
javascriptGenerator.forBlock["logic_boolean"] = (block) => {
  const val = block.getFieldValue("BOOL") === "TRUE";
  return [val, javascriptGenerator.ORDER_ATOMIC];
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
  
    // 한국어 메시지 등록
    Blockly.setLocale(ko);
  
    // // 🚨 inject 하기 전에 덮어써야 함
    // Blockly.Flyout.prototype.clickBlock_ = function(block, e) {
    //   // 클릭 시 아무것도 하지 않음 (복사 전용 모드)
    //   return;
    // };

   

  
    defineCustomBlocks();
  
    workspace.current = Blockly.inject(blocklyDiv.current, {
      toolbox: toolboxXml,
      scrollbars: true,
      trashcan: true,
      renderer: "zelos",
      theme: DarkTheme,
      scrollbars: false,
    });


    const baseVariables = [
      "temperature",
      "humidity",
      "soil_moisture",
      "co2",
      "lux",
    ];
    
    // 기존 변수 목록에 없으면 생성
    baseVariables.forEach((name) => {
      if (!workspace.current.getVariable(name)) {
        workspace.current.createVariable(name);
      }
    });
  
    setTimeout(() => {
      const toolbox = workspace.current.getToolbox?.();
      if (toolbox) {
        const items = toolbox.getToolboxItems();
        if (items.length > 0) {
          // 항상 첫 번째 카테고리(🌱 팜 제어)를 선택
          toolbox.setSelectedItem(items[0]);
        }
      }
    }, 0);
    
    const toolbox = workspace.current.getToolbox();
    if (toolbox) {
      const flyout = toolbox.getFlyout();
      if (flyout) {
        // 자동 닫힘 막기
        flyout.setAutoClose(false);

        // 스크롤 동작 무력화 (블록 고정)
        flyout.scrollTo = function(y) {
          return; // 기본 translateY 이동 막음
        };
      }
    }

    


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
