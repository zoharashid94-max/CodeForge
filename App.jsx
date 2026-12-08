
import { useEffect, useMemo, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import "./App.css";

function getStarterCode(problem, language) {
  const title = (problem?.title || "").toLowerCase();

  // PYTHON STARTER CODES
  if (language === "python") {
    if (title.includes("two sum")) {
      return `data = list(map(int, input().split()))
nums = data[:-1]
target = data[-1]

answer = [-1, -1]
for i in range(len(nums)):
    for j in range(i + 1, len(nums)):
        if nums[i] + nums[j] == target:
            answer = [i, j]
            break
    if answer != [-1, -1]:
        break

print(*answer)
`;
    }

    if (title.includes("reverse")) {
      return `text = input()
print(text[::-1])
`;
    }

    if (title.includes("binary search")) {
      return `data = list(map(int, input().split()))
nums = data[:-1]
target = data[-1]

left, right = 0, len(nums) - 1
answer = -1

while left <= right:
    mid = (left + right) // 2

    if nums[mid] == target:
        answer = mid
        break
    elif nums[mid] < target:
        left = mid + 1
    else:
        right = mid - 1

print(answer)
`;
    }

    if (title.includes("palindrome")) {
      return `text = input().strip()
print("True" if text == text[::-1] else "False")
`;
    }

    if (title.includes("multiply")) {
      return `number = int(input())
print(number * 2)
`;
    }

    return `# Write your Python code here
`;
  }

  // JAVASCRIPT STARTER CODES
  if (language === "javascript") {
    if (title.includes("two sum")) {
      return `const fs = require("fs");
const input = fs.readFileSync(0, "utf8").trim();
const data = input ? input.split(/\\s+/).map(Number) : [];

if (data.length < 3) {
  console.log("-1 -1");
} else {
  const target = data.pop();
  const nums = data;
  let answer = [-1, -1];

  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === target) {
        answer = [i, j];
        break;
      }
    }
    if (answer[0] !== -1) break;
  }

  console.log(answer.join(" "));
}
`;
    }

    if (title.includes("reverse")) {
      return `const fs = require("fs");
const text = fs.readFileSync(0, "utf8").replace(/\\r?\\n$/, "");
console.log([...text].reverse().join(""));
`;
    }

    if (title.includes("binary search")) {
      return `const fs = require("fs");
const input = fs.readFileSync(0, "utf8").trim();
const data = input ? input.split(/\\s+/).map(Number) : [];

if (data.length < 2) {
  console.log(-1);
} else {
  const target = data.pop();
  const nums = data;

  let left = 0;
  let right = nums.length - 1;
  let answer = -1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);

    if (nums[mid] === target) {
      answer = mid;
      break;
    } else if (nums[mid] < target) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  console.log(answer);
}
`;
    }

    if (title.includes("palindrome")) {
      return `const fs = require("fs");
const text = fs.readFileSync(0, "utf8").trim();
const reversed = [...text].reverse().join("");

console.log(text === reversed ? "True" : "False");
`;
    }

    if (title.includes("multiply")) {
      return `const fs = require("fs");
const input = fs.readFileSync(0, "utf8").trim();
const number = Number(input);

console.log(number * 2);
`;
    }

    return `const fs = require("fs");
const input = fs.readFileSync(0, "utf8");
console.log(input);
`;
  }

  // C++ STARTER CODES
  if (language === "cpp") {
    if (title.includes("two sum")) {
      return `#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> data;
    int x;

    while (cin >> x) {
        data.push_back(x);
    }

    if (data.size() < 3) {
        cout << "-1 -1" << endl;
        return 0;
    }

    int target = data.back();
    data.pop_back();

    for (int i = 0; i < (int)data.size(); i++) {
        for (int j = i + 1; j < (int)data.size(); j++) {
            if (data[i] + data[j] == target) {
                cout << i << " " << j << endl;
                return 0;
            }
        }
    }

    cout << "-1 -1" << endl;
    return 0;
}
`;
    }

    if (title.includes("reverse")) {
      return `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    string text;
    getline(cin, text);

    reverse(text.begin(), text.end());
    cout << text << endl;

    return 0;
}
`;
    }

    if (title.includes("binary search")) {
      return `#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> nums;
    int x;

    while (cin >> x) {
        nums.push_back(x);
    }

    if (nums.size() < 2) {
        cout << -1 << endl;
        return 0;
    }

    int target = nums.back();
    nums.pop_back();

    int left = 0;
    int right = (int)nums.size() - 1;
    int answer = -1;

    while (left <= right) {
        int mid = left + (right - left) / 2;

        if (nums[mid] == target) {
            answer = mid;
            break;
        } else if (nums[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    cout << answer << endl;
    return 0;
}
`;
    }

    if (title.includes("palindrome")) {
      return `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    string text;
    getline(cin, text);

    string reversed = text;
    reverse(reversed.begin(), reversed.end());

    cout << (text == reversed ? "True" : "False") << endl;
    return 0;
}
`;
    }

    if (title.includes("multiply")) {
      return `#include <iostream>
using namespace std;

int main() {
    long long number;

    if (!(cin >> number)) {
        return 0;
    }

    cout << number * 2 << endl;
    return 0;
}
`;
    }

    return `#include <iostream>
using namespace std;

int main() {
    // Write your C++ code here
    return 0;
}
`;
  }

  return "";
}

function App() {
  const [problems, setProblems] = useState([]);
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("All");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProblem, setSelectedProblem] = useState(null);

  const [language, setLanguage] = useState("python");
  const [code, setCode] = useState("");
  const editorRef = useRef(null);
  const [editorReady, setEditorReady] = useState(false);

  const [stdin, setStdin] = useState("");
  const [runningCode, setRunningCode] = useState(false);
  const [runResult, setRunResult] = useState(null);

  async function loadProblems() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/problems");

      if (!response.ok) {
        throw new Error("Unable to load programming problems.");
      }

      const data = await response.json();
      setProblems(Array.isArray(data.problems) ? data.problems : []);
    } catch {
      setError(
        "Could not connect to the server. Please check that your backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProblems();
  }, []);

  useEffect(() => {
    if (selectedProblem) {
      const starter = getStarterCode(selectedProblem, language);

      setCode(starter);
      setStdin("");
      setRunResult(null);
      editorRef.current = null;
      setEditorReady(false);
    }
  }, [selectedProblem, language]);

  const categories = useMemo(
    () => [
      "All",
      ...new Set(problems.map((problem) => problem.category).filter(Boolean)),
    ],
    [problems]
  );

  const filteredProblems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return problems.filter((problem) => {
      const title = (problem.title || "").toLowerCase();
      const description = (problem.description || "").toLowerCase();
      const problemCategory = (problem.category || "").toLowerCase();

      return (
        (title.includes(query) ||
          description.includes(query) ||
          problemCategory.includes(query)) &&
        (difficulty === "All" || problem.difficulty === difficulty) &&
        (category === "All" || problem.category === category)
      );
    });
  }, [problems, search, difficulty, category]);

  const difficultyCount = (level) =>
    problems.filter((problem) => problem.difficulty === level).length;

  const resetFilters = () => {
    setSearch("");
    setDifficulty("All");
    setCategory("All");
  };

  const goBackToProblems = () => {
    setSelectedProblem(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetCode = () => {
    const starter = getStarterCode(selectedProblem, language);

    setCode(starter);
    editorRef.current?.setValue(starter);
    setStdin("");
    setRunResult(null);
  };

  async function readResponse(response) {
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const detail =
        typeof data.detail === "string"
          ? data.detail
          : JSON.stringify(data.detail || data);

      throw new Error(detail || `Request failed (${response.status}).`);
    }

    return data;
  }

  const runCode = async () => {
    const currentCode = editorRef.current?.getValue() ?? code;

    if (!currentCode.trim()) {
      setRunResult({
        status: "Error",
        output: "",
        error: "Please write some code before running.",
      });
      return;
    }

    try {
      setRunningCode(true);
      setRunResult(null);

      const response = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source_code: currentCode,
          language,
          stdin,
        }),
      });

      setRunResult(await readResponse(response));
    } catch (err) {
      setRunResult({
        status: "Error",
        output: "",
        error:
          err.message ||
          "Could not execute code. Please check your backend connection.",
      });
    } finally {
      setRunningCode(false);
    }
  };

  const renderDetailSection = (heading, value) => {
    if (value === undefined || value === null || value === "") return null;

    return (
      <section
        key={heading}
        style={{
          marginTop: "22px",
          padding: "20px",
          border: "1px solid rgba(148, 163, 184, 0.18)",
          borderRadius: "12px",
          background: "rgba(148, 163, 184, 0.04)",
        }}
      >
        <h3 style={{ marginTop: 0 }}>{heading}</h3>
        <pre
          style={{
            margin: 0,
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere",
            fontFamily: "inherit",
            lineHeight: 1.8,
          }}
        >
          {typeof value === "string"
            ? value
            : JSON.stringify(value, null, 2)}
        </pre>
      </section>
    );
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a
          className="brand"
          href="#problems"
          onClick={(event) => {
            event.preventDefault();
            goBackToProblems();
          }}
        >
          <span className="brand-icon">&lt;/&gt;</span>
          <span>
            Code<span className="brand-accent">Forge</span>
          </span>
        </a>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="navigation" aria-label="Main navigation">
          <a
            className={`nav-item ${!selectedProblem ? "active" : ""}`}
            href="#problems"
            onClick={(event) => {
              event.preventDefault();
              goBackToProblems();
            }}
          >
            <span aria-hidden="true">▦</span> Problems
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-status">
            <span
              className="status-dot"
              style={{
                background: loading
                  ? "#fbbf24"
                  : error
                    ? "#fb7185"
                    : "#2dd4bf",
              }}
            />
            <div>
              <strong>
                {loading
                  ? "Connecting..."
                  : error
                    ? "System offline"
                    : "System online"}
              </strong>
              <small>CodeForge API</small>
            </div>
          </div>
          <p>Build skills. Solve problems.</p>
          <small className="sidebar-version">CODEFORGE · VERSION 1.2</small>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span>
            {!selectedProblem ? (
              <strong>Problems</strong>
            ) : (
              <>
                <a
                  href="#problems"
                  onClick={(event) => {
                    event.preventDefault();
                    goBackToProblems();
                  }}
                  style={{ color: "inherit", textDecoration: "none" }}
                >
                  Problems
                </a>
                <span>/</span>
                <strong>Code Editor</strong>
              </>
            )}
          </div>

          <div className="api-status">
            <span
              className="status-dot"
              style={{
                background: loading
                  ? "#fbbf24"
                  : error
                    ? "#fb7185"
                    : "#2dd4bf",
              }}
            />
            {loading ? "Connecting..." : error ? "API Offline" : "API Connected"}
          </div>
        </header>

        {selectedProblem ? (
          <section className="page-content">
            <button
              type="button"
              className="reset-button"
              onClick={goBackToProblems}
              style={{ marginBottom: "28px" }}
            >
              ← Back to Problems
            </button>

            <div className="eyebrow">
              <span className="eyebrow-line" />
              CODING WORKSPACE
            </div>

            <div className="hero">
              <div>
                <h1>{selectedProblem.title}</h1>
                <p>
                  Write your code, provide input, and run it to see the output.
                </p>
              </div>
            </div>

            <div
              className="stats-grid"
              style={{
                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              }}
            >
              <div className="stat-card">
                <div className="stat-top">
                  <span>Difficulty</span>
                </div>
                <strong style={{ fontSize: "22px" }}>
                  {selectedProblem.difficulty || "Not specified"}
                </strong>
                <small>Problem level</small>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Category</span>
                </div>
                <strong style={{ fontSize: "22px" }}>
                  {selectedProblem.category || "Not specified"}
                </strong>
                <small>Problem topic</small>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Problem ID</span>
                </div>
                <strong style={{ fontSize: "22px" }}>
                  #{selectedProblem.id}
                </strong>
                <small>Unique identifier</small>
              </div>
            </div>

            <section className="problem-section">
              <div className="section-heading">
                <div>
                  <h2>Problem Statement</h2>
                  <p>Read the problem, then write your solution below.</p>
                </div>
              </div>

              <div
                className="filter-panel"
                style={{ padding: "24px", lineHeight: 1.8 }}
              >
                <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>
                  {selectedProblem.description ||
                    "No problem description is available."}
                </p>

                {renderDetailSection(
                  "Input",
                  selectedProblem.input_description ?? selectedProblem.input
                )}
                {renderDetailSection(
                  "Output",
                  selectedProblem.output_description ?? selectedProblem.output
                )}
                {renderDetailSection(
                  "Example Input",
                  selectedProblem.example_input ?? selectedProblem.sample_input
                )}
                {renderDetailSection(
                  "Example Output",
                  selectedProblem.example_output ?? selectedProblem.sample_output
                )}
                {renderDetailSection(
                  "Constraints",
                  selectedProblem.constraints
                )}
              </div>

              <div
                className="filter-panel"
                style={{ marginTop: "22px", padding: 0, overflow: "hidden" }}
              >
                <div
                  style={{
                    padding: "20px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "14px",
                    borderBottom: "1px solid rgba(148, 163, 184, 0.18)",
                  }}
                >
                  <div>
                    <h2 style={{ margin: 0 }}>Code Editor</h2>
                    <p style={{ margin: "6px 0 0", fontSize: "13px" }}>
                      Write code and run it to see the result.
                    </p>
                  </div>

                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      flexWrap: "wrap",
                      fontSize: "13px",
                    }}
                  >
                    Language
                    <select
                      value={language}
                      onChange={(event) => setLanguage(event.target.value)}
                      style={{
                        padding: "10px 12px",
                        borderRadius: "8px",
                        border: "1px solid rgba(148, 163, 184, 0.3)",
                        background: "#101f2b",
                        color: "#e5edf5",
                        cursor: "pointer",
                      }}
                    >
                      <option value="python">Python</option>
                      <option value="javascript">JavaScript</option>
                      <option value="cpp">C++</option>
                    </select>
                  </label>
                </div>

                <div style={{ background: "#0b1220" }}>
                  <div
                    style={{
                      minHeight: "38px",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "0 16px",
                      borderBottom: "1px solid rgba(148, 163, 184, 0.12)",
                      color: "#9ca3af",
                      fontSize: "12px",
                    }}
                  >
                    <span style={{ color: "#36e0c0" }}>●</span>
                    {language === "python"
                      ? "solution.py"
                      : language === "javascript"
                        ? "solution.js"
                        : "solution.cpp"}
                  </div>

                  <Editor
                    height="420px"
                    language={language}
                    theme="vs-dark"
                    value={code}
                    onChange={(value) => setCode(value ?? "")}
                    onMount={(editor) => {
                      editorRef.current = editor;
                      setEditorReady(true);
                    }}
                    loading={
                      <div style={{ padding: "24px", color: "#9ca3af" }}>
                        Loading code editor...
                      </div>
                    }
                    options={{
                      minimap: { enabled: false },
                      lineNumbers: "on",
                      fontSize: 14,
                      fontFamily: "Consolas, 'Courier New', monospace",
                      automaticLayout: true,
                      scrollBeyondLastLine: false,
                      wordWrap: "on",
                      tabSize: 4,
                      insertSpaces: true,
                      padding: { top: 16, bottom: 16 },
                      renderLineHighlight: "all",
                      bracketPairColorization: { enabled: true },
                    }}
                  />
                </div>

                <div
                  style={{
                    padding: "14px 20px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "12px",
                    flexWrap: "wrap",
                  }}
                >
                  <span style={{ color: "#9ca3af", fontSize: "12px" }}>
                    {editorReady ? "Editor ready" : "Preparing editor..."} ·{" "}
                    {language.toUpperCase()}
                  </span>

                  <button
                    type="button"
                    className="reset-button"
                    onClick={resetCode}
                  >
                    ↻ Reset Code
                  </button>
                </div>
              </div>

              <div
                className="filter-panel"
                style={{ marginTop: "18px", padding: "20px" }}
              >
                <h3 style={{ marginTop: 0 }}>Run Your Code</h3>
                <p>Enter any required input, then click Run Code.</p>

                <label
                  htmlFor="code-input"
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 600,
                  }}
                >
                  Custom Input
                </label>

                <textarea
                  id="code-input"
                  value={stdin}
                  onChange={(event) => setStdin(event.target.value)}
                  placeholder="Example for Two Sum: 2 7 11 15 9"
                  rows={3}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "12px",
                    borderRadius: "8px",
                    border: "1px solid rgba(148, 163, 184, 0.3)",
                    background: "#0b1220",
                    color: "#e5edf5",
                    fontFamily: "Consolas, monospace",
                    resize: "vertical",
                    marginBottom: "14px",
                  }}
                />

                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="view-button"
                    onClick={runCode}
                    disabled={runningCode}
                    style={{
                      opacity: runningCode ? 0.65 : 1,
                      cursor: runningCode ? "wait" : "pointer",
                    }}
                  >
                    {runningCode ? "Running..." : "▶ Run Code"}
                  </button>

                  <button
                    type="button"
                    className="reset-button"
                    onClick={() => setRunResult(null)}
                    disabled={runningCode}
                  >
                    Clear Output
                  </button>
                </div>

                {runningCode && (
                  <p role="status" style={{ marginTop: "18px" }}>
                    Executing your code...
                  </p>
                )}

                {runResult && (
                  <section
                    aria-live="polite"
                    style={{
                      marginTop: "20px",
                      padding: "16px",
                      borderRadius: "10px",
                      border: "1px solid rgba(148, 163, 184, 0.25)",
                      background: "#0b1220",
                      color: "#e5edf5",
                    }}
                  >
                    <h4 style={{ marginTop: 0 }}>
                      Execution Result: {runResult.status || "Completed"}
                    </h4>

                    <div style={{ marginBottom: "14px" }}>
                      <strong>Output</strong>
                      <pre
                        style={{
                          whiteSpace: "pre-wrap",
                          overflowWrap: "anywhere",
                          fontFamily: "Consolas, monospace",
                          minHeight: "24px",
                        }}
                      >
                        {runResult.output || "(No output)"}
                      </pre>
                    </div>

                    {runResult.error && (
                      <div style={{ marginBottom: "14px" }}>
                        <strong style={{ color: "#fb7185" }}>Error</strong>
                        <pre
                          style={{
                            whiteSpace: "pre-wrap",
                            overflowWrap: "anywhere",
                            color: "#fb7185",
                            fontFamily: "Consolas, monospace",
                          }}
                        >
                          {runResult.error}
                        </pre>
                      </div>
                    )}

                    {runResult.time != null && (
                      <p>
                        <strong>Execution Time:</strong> {runResult.time} seconds
                      </p>
                    )}

                    {runResult.memory != null && (
                      <p>
                        <strong>Memory:</strong> {runResult.memory} KB
                      </p>
                    )}
                  </section>
                )}
              </div>
            </section>

            <footer className="page-footer">
              <span>
                CodeForge <span className="footer-dot">●</span> Learn by solving.
              </span>
              <span>Made for curious minds.</span>
            </footer>
          </section>
        ) : (
          <section className="page-content" id="problems">
            <div className="eyebrow">
              <span className="eyebrow-line" />
              YOUR CODING WORKSPACE
            </div>

            <div className="hero">
              <div>
                <h1>
                  Sharpen your <span>logic.</span>
                </h1>
                <p>
                  Practice programming, challenge yourself, and grow one problem
                  at a time.
                </p>
              </div>

              <div className="hero-decoration" aria-hidden="true">
                <span>&lt;</span>
                <span className="decoration-slash">/</span>
                <span>&gt;</span>
              </div>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Problems</span>
                  <span className="stat-icon purple">⌘</span>
                </div>
                <strong>{problems.length}</strong>
                <small>Available challenges</small>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Easy</span>
                  <span className="stat-icon green">↗</span>
                </div>
                <strong>{difficultyCount("Easy")}</strong>
                <small>Build your foundations</small>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Medium</span>
                  <span className="stat-icon orange">◇</span>
                </div>
                <strong>{difficultyCount("Medium")}</strong>
                <small>Put your skills to work</small>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Hard</span>
                  <span className="stat-icon red">⚡</span>
                </div>
                <strong>{difficultyCount("Hard")}</strong>
                <small>Take on a challenge</small>
              </div>
            </div>

            <section className="problem-section">
              <div className="section-heading">
                <div>
                  <h2>Problem Library</h2>
                  <p>Choose a problem and run your code.</p>
                </div>

                <span className="problem-total">
                  {filteredProblems.length}{" "}
                  {filteredProblems.length === 1 ? "problem" : "problems"}
                </span>
              </div>

              <div className="filter-panel">
                <div className="search-box">
                  <span className="search-icon">⌕</span>
                  <input
                    type="search"
                    aria-label="Search programming problems"
                    placeholder="Search by title, category or keyword..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                  <kbd>SEARCH</kbd>
                </div>

                <div className="filter-row">
                  <label>
                    <span>Difficulty</span>
                    <select
                      value={difficulty}
                      onChange={(event) => setDifficulty(event.target.value)}
                    >
                      <option value="All">All difficulties</option>
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </label>

                  <label>
                    <span>Category</span>
                    <select
                      value={category}
                      onChange={(event) => setCategory(event.target.value)}
                    >
                      {categories.map((item) => (
                        <option key={item} value={item}>
                          {item === "All" ? "All categories" : item}
                        </option>
                      ))}
                    </select>
                  </label>

                  <button
                    type="button"
                    className="reset-button"
                    onClick={resetFilters}
                  >
                    Reset filters
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="message-panel" role="status">
                  <div className="loader" />
                  <p>Loading problems from CodeForge...</p>
                </div>
              ) : error ? (
                <div className="message-panel error-panel" role="alert">
                  <span className="message-symbol">!</span>
                  <h3>Connection issue</h3>
                  <p>{error}</p>
                  <button
                    type="button"
                    className="retry-button"
                    onClick={loadProblems}
                  >
                    Try again
                  </button>
                </div>
              ) : filteredProblems.length === 0 ? (
                <div className="message-panel">
                  <span className="empty-symbol">⌕</span>
                  <h3>No problems found</h3>
                  <p>Try another search or reset your filters.</p>

                  {(search || difficulty !== "All" || category !== "All") && (
                    <button
                      type="button"
                      className="reset-button"
                      onClick={resetFilters}
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="problem-list">
                  {filteredProblems.map((problem, index) => (
                    <article className="problem-card" key={problem.id}>
                      <div className="problem-number">
                        {String(index + 1).padStart(2, "0")}
                      </div>

                      <div className="problem-info">
                        <div className="problem-title-row">
                          <h3>{problem.title}</h3>
                          <span
                            className={`difficulty-badge ${(problem.difficulty || "").toLowerCase()}`}
                          >
                            {problem.difficulty}
                          </span>
                        </div>

                        <p>{problem.description}</p>

                        <div className="problem-meta">
                          <span className="category-tag">
                            ◇ {problem.category}
                          </span>
                          <span className="problem-id">ID: {problem.id}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="view-button"
                        onClick={() => {
                          setSelectedProblem(problem);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        Open <span aria-hidden="true">↗</span>
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <footer className="page-footer">
              <span>
                CodeForge <span className="footer-dot">●</span> Learn by solving.
              </span>
              <span>Made for curious minds.</span>
            </footer>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
