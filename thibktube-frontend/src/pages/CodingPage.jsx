import { useState } from "react";
import API from "../services/api";
import Editor from "@monaco-editor/react";
import {
  Play,
  Code2,
  MonitorPlay,
  Copy,
  RotateCcw,
  Terminal,
} from "lucide-react";
import CodingPlatformsPage from "./CodingPlatformsPage";

function CodingPage() {
  const [selectedLanguage, setSelectedLanguage] = useState("html");

  const [loading, setLoading] = useState(false);

  const [output, setOutput] = useState("");

  const [leftWidth, setLeftWidth] = useState(50);

  const starterCode = {
    html: `<!DOCTYPE html>
<html>
<head>
  <title>ThinkTube Playground</title>

  <style>

    h1{
      color: #111827;
    }

  </style>
</head>

<body>

  <h1>Hello Welcome Here Developer</h1>

</body>
</html>`,

    python: `print("Hello Developer")

name = "ThinkTube"

print("Welcome to", name)`,

    java: `public class Main {

    public static void main(String[] args) {

        System.out.println("Hello Welcome Here Developer");

    }

}`,

    javascript: `console.log("Hello Developer");

`,

    c: `#include <stdio.h>

int main() {

   printf("Hello Developer");

   return 0;
}`,

    cpp: `#include <iostream>

using namespace std;

int main() {

   cout << "Hello Developer";

   return 0;
}`,
  };

  const [code, setCode] = useState(starterCode.html);

  const handleLanguageChange = (language) => {
    setSelectedLanguage(language);

    setCode(starterCode[language]);

    setOutput("");
  };

  const runCode = async () => {
    if (selectedLanguage === "html") {
      setOutput("HTML preview rendered successfully.");
      return;
    }

    try {
      setLoading(true);

      setOutput("Running code...");

      const response = await API.post("/code/run", {
        code,
        language: selectedLanguage,
      });

      setOutput(response.data);
    } catch (error) {
      console.log(error);

      if (error.response && error.response.data) {
        setOutput(error.response.data);
      } else {
        setOutput(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const copyCode = async () => {
    await navigator.clipboard.writeText(code);

    alert("Code copied!");
  };

  const resetCode = () => {
    setCode(starterCode[selectedLanguage]);

    setOutput("");
  };

  return (
    <div className="min-h-screen bg-[#1f1f1f] p-4 pl-4 pt-6">
      <div className="flex gap-2 w-full">
        {/* LEFT */}
        <div
          className="bg-[#0f172a] rounded-1xl overflow-hidden shadow-lg border border-slate-800"
          style={{ width: `${leftWidth}%` }}
        >
          {/* HEADER */}
          <div className="flex items-center justify-between px-4 py-3 bg-[#172554] border-b border-slate-800">
            {/* LEFT */}
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                <Code2 size={20} className="text-white" />
              </div>

              <div>
                <h2 className="text-lg font-bold text-white leading-none">
                  Smart Editor
                </h2>

                <p className="text-[11px] text-slate-300 mt-1">
                  Write code instantly
                </p>
              </div>
            </div>

            {/* BUTTONS */}
            <div className="flex items-center gap-2 flex-wrap">
              {/* SELECT */}
              <div className="bg-white/10 rounded-lg px-3 py-1.5">
                <select
                  value={selectedLanguage}
                  onChange={(e) => handleLanguageChange(e.target.value)}
                  className="bg-transparent text-white outline-none text-sm"
                >
                  <option value="html" className="text-black">
                    HTML
                  </option>

                  <option value="javascript" className="text-black">
                    JavaScript
                  </option>

                  <option value="python" className="text-black">
                    Python
                  </option>

                  <option value="java" className="text-black">
                    Java
                  </option>

                  <option value="c" className="text-black">
                    C
                  </option>

                  <option value="cpp" className="text-black">
                    C++
                  </option>
                </select>
              </div>

              {/* RUN */}
              <button
                onClick={runCode}
                className="h-9 px-4 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-white flex items-center gap-2 text-sm font-medium hover:scale-105 transition"
              >
                <Play size={14} />

                {loading ? "Running..." : "Run"}
              </button>

              {/* COPY */}
              <button
                onClick={copyCode}
                className="h-9 px-4 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center gap-2 text-sm"
              >
                <Copy size={14} />
                Copy
              </button>

              {/* RESET */}
              <button
                onClick={resetCode}
                className="h-9 px-4 rounded-lg bg-white/10 hover:bg-red-500 text-white flex items-center gap-2 text-sm"
              >
                <RotateCcw size={14} />
                Reset
              </button>
            </div>
          </div>

          {/* EDITOR */}
          <div className="h-[620px] overflow-auto">
            <Editor
              height="100%"
              language={selectedLanguage === "cpp" ? "cpp" : selectedLanguage}
              theme="vs-dark"
              value={code}
              onChange={(value) => setCode(value || "")}
              options={{
                fontSize: 14,

                minimap: {
                  enabled: false,
                },

                smoothScrolling: true,

                automaticLayout: true,

                scrollBeyondLastLine: false,

                wordWrap: "on",

                tabSize: 2,

                mouseWheelZoom: false,

                scrollPredominantAxis: false,

                scrollbar: {
                  alwaysConsumeMouseWheel: false,
                  verticalScrollbarSize: 8,
                  horizontalScrollbarSize: 8,
                  useShadows: false,
                },

                padding: {
                  top: 12,
                },

                lineHeight: 22,
              }}
            />
          </div>
        </div>

        <div
          className="w-1 bg-slate-700 hover:bg-cyan-500 cursor-col-resize transition-all duration-150"
          onMouseDown={(e) => {
            e.preventDefault();

            const startX = e.clientX;

            const startWidth = leftWidth;

            const handleMouseMove = (moveEvent) => {
              const newWidth =
                startWidth +
                ((moveEvent.clientX - startX) / window.innerWidth) * 100;

              if (newWidth > 20 && newWidth < 80) {
                setLeftWidth(newWidth);
              }
            };

            const handleMouseUp = () => {
              window.removeEventListener("mousemove", handleMouseMove);

              window.removeEventListener("mouseup", handleMouseUp);
            };

            window.addEventListener("mousemove", handleMouseMove);

            window.addEventListener("mouseup", handleMouseUp);
          }}
        />

        {/* RIGHT */}
        <div className="space-y-4" style={{ width: `${100 - leftWidth}%` }}>
          {/* OUTPUT */}
          <div className="bg-white rounded-1xl shadow-lg border border-gray-200 overflow-hidden">
            {/* HEADER */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
                  <MonitorPlay size={20} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Live Output
                  </h2>

                  <p className="text-xs text-gray-500">Real-time preview</p>
                </div>
              </div>

              <button
                onClick={runCode}
                className="h-9 px-4 rounded-xl bg-black text-white text-sm hover:scale-105 transition"
              >
                Refresh
              </button>
            </div>

            {/* BODY */}
            <div className="bg-[#f8fafc] p-5 min-h-[570px]">
              {selectedLanguage === "html" ? (
                <iframe
                  title="output"
                  srcDoc={code}
                  className="w-full h-[570px] bg-white rounded-1xl border border-gray-200"
                />
              ) : (
                <div className="bg-[#0f172a] rounded-1xl p-5 min-h-[570px] text-green-400 font-mono text-sm whitespace-pre-wrap overflow-auto">
                  {loading ? "Running code..." : output}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <CodingPlatformsPage />
    </div>
  );
}

export default CodingPage;
