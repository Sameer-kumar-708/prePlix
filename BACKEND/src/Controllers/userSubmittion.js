const Problem = require("../models/problem");
const submission = require("../models/submission");
const {
  getLanguageById,
  submitBatch,
  submitToken,
} = require("../utils/languageId");

const wrapCode = (code, language, problem) => {
  const startCodeObj = problem.startCode.find(s => s.language.toLowerCase() === language.toLowerCase() || (language === "c++" && s.language === "C++"));
  const startCode = startCodeObj ? startCodeObj.initialCode : "";

  // If code already contains main, do not wrap
  if (code.includes("main(") || code.includes("main (") || code.includes("public static void main")) {
    return code;
  }

  if (language === "c++" || language === "cpp") {
    // Attempt to parse C++ method signature from startCode
    const match = startCode.match(/class\s+Solution\s*\{[\s\S]*?public:[\s\S]*?([\w<>\s:,*&]+)\s+(\w+)\s*\(([^)]*)\)/);
    if (!match) return code;

    const returnType = match[1].trim();
    const methodName = match[2].trim();
    const paramsStr = match[3].trim();

    const params = paramsStr.split(",").map(p => p.trim()).filter(Boolean);
    const parsedParams = params.map(p => {
      const parts = p.split(/\s+/);
      const name = parts.pop().replace(/[&*]/g, "").trim();
      const type = parts.join(" ").trim();
      return { type, name };
    });

    // Helper functions
    let helperCode = `#include <iostream>
#include <vector>
#include <string>
#include <regex>
#include <sstream>
using namespace std;

vector<int> parseVectorInt(const string& str, const string& name) {
    vector<int> res;
    size_t namePos = str.find(name);
    if (namePos == string::npos) namePos = 0;
    size_t start = str.find('[', namePos);
    size_t end = str.find(']', namePos);
    if (start != string::npos && end != string::npos && end > start) {
        string sub = str.substr(start + 1, end - start - 1);
        regex re("-?\\\\d+");
        sregex_iterator next(sub.begin(), sub.end(), re);
        sregex_iterator end_it;
        while (next != end_it) {
            res.push_back(stoi(next->str()));
            next++;
        }
    }
    return res;
}

int parseIntParam(const string& str, const string& name) {
    regex re(name + "\\\\s*=\\\\s*(-?\\\\d+)");
    smatch match;
    if (regex_search(str, match, re)) {
        return stoi(match[1].str());
    }
    size_t namePos = str.find(name);
    if (namePos != string::npos) {
        string sub = str.substr(namePos);
        regex re_num("-?\\\\d+");
        if (regex_search(sub, match, re_num)) {
            return stoi(match.str());
        }
    }
    regex re_num("-?\\\\d+");
    if (regex_search(str, match, re_num)) {
        return stoi(match.str());
    }
    return 0;
}
`;

    // Construct user solution with standard headers prepended if not present
    let finalCode = "";
    if (!code.includes("#include")) {
      finalCode += helperCode + "\n";
    }
    finalCode += code + "\n";

    // Append main function
    let mainFunc = `int main() {
    string input;
    if (getline(cin, input)) {
`;

    // Declare and parse parameters
    parsedParams.forEach(p => {
      if (p.type.includes("vector<int>")) {
        mainFunc += `        vector<int> ${p.name} = parseVectorInt(input, "${p.name}");\n`;
      } else if (p.type.includes("int")) {
        mainFunc += `        int ${p.name} = parseIntParam(input, "${p.name}");\n`;
      }
    });

    mainFunc += `        Solution sol;\n`;

    // Call method and print result
    const argsList = parsedParams.map(p => p.name).join(", ");
    if (returnType.includes("vector<vector<int>>")) {
      mainFunc += `        vector<vector<int>> res = sol.${methodName}(${argsList});\n`;
      mainFunc += `        cout << "[";\n`;
      mainFunc += `        for (size_t i = 0; i < res.size(); i++) {\n`;
      mainFunc += `            cout << "   [";\n`;
      mainFunc += `            for (size_t j = 0; j < res[i].size(); j++) {\n`;
      mainFunc += `                cout << res[i][j];\n`;
      mainFunc += `                if (j + 1 < res[i].size()) cout << ",";\n`;
      mainFunc += `            }\n`;
      mainFunc += `            cout << "]";\n`;
      mainFunc += `            if (i + 1 < res.size()) cout << ",";\n`;
      mainFunc += `        }\n`;
      mainFunc += `        cout << " ]";\n`;
    } else if (returnType.includes("vector<int>")) {
      mainFunc += `        vector<int> res = sol.${methodName}(${argsList});\n`;
      mainFunc += `        cout << "[";\n`;
      mainFunc += `        for (size_t i = 0; i < res.size(); i++) {\n`;
      mainFunc += `            cout << res[i];\n`;
      mainFunc += `            if (i + 1 < res.size()) cout << ",";\n`;
      mainFunc += `        }\n`;
      mainFunc += `        cout << "]";\n`;
    } else {
      mainFunc += `        cout << sol.${methodName}(${argsList});\n`;
    }

    mainFunc += `    }\n    return 0;\n}`;

    finalCode += mainFunc;
    return finalCode;
  }

  if (language === "java") {
    // Attempt to parse Java method signature from startCode
    const match = startCode.match(/(?:public|private|protected)?\s*([\w<>\[\]\s]+)\s+(\w+)\s*\(([^)]*)\)/);
    if (!match) return code;

    const returnType = match[1].trim();
    const methodName = match[2].trim();
    const paramsStr = match[3].trim();

    const params = paramsStr.split(",").map(p => p.trim()).filter(Boolean);
    const parsedParams = params.map(p => {
      const parts = p.split(/\s+/);
      const name = parts.pop().replace(/[&*]/g, "").trim();
      const type = parts.join(" ").trim();
      return { type, name };
    });

    let mainClass = `
import java.util.*;
import java.io.*;

public class Main {
    private static int[] parseArray(String input, String name) {
        int namePos = input.indexOf(name);
        if (namePos == -1) namePos = 0;
        int start = input.indexOf('[', namePos);
        int end = input.indexOf(']', namePos);
        if (start != -1 && end != -1 && end > start) {
            String sub = input.substring(start + 1, end).trim();
            if (sub.isEmpty()) return new int[0];
            String[] parts = sub.split(",");
            int[] res = new int[parts.length];
            for (int i = 0; i < parts.length; i++) {
                res[i] = Integer.parseInt(parts[i].trim());
            }
            return res;
        }
        return new int[0];
    }

    private static int parseIntParam(String input, String name) {
        java.util.regex.Pattern p = java.util.regex.Pattern.compile(name + "\\\\s*=\\\\s*(-?\\\\d+)");
        java.util.regex.Matcher m = p.matcher(input);
        if (m.find()) {
            return Integer.parseInt(m.group(1));
        }
        int namePos = input.indexOf(name);
        if (namePos != -1) {
            String sub = input.substring(namePos);
            java.util.regex.Pattern pNum = java.util.regex.Pattern.compile("-?\\\\d+");
            java.util.regex.Matcher mNum = pNum.matcher(sub);
            if (mNum.find()) {
                return Integer.parseInt(mNum.group());
            }
        }
        java.util.regex.Pattern pNum = java.util.regex.Pattern.compile("-?\\\\d+");
        java.util.regex.Matcher mNum = pNum.matcher(input);
        if (mNum.find()) {
            return Integer.parseInt(mNum.group());
        }
        return 0;
    }

    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String input = br.readLine();
        if (input != null) {
`;

    // Parse parameters
    parsedParams.forEach(p => {
      if (p.type.includes("int[]")) {
        mainClass += `            int[] ${p.name} = parseArray(input, "${p.name}");\n`;
      } else if (p.type.includes("int")) {
        mainClass += `            int ${p.name} = parseIntParam(input, "${p.name}");\n`;
      }
    });

    mainClass += `            Solution sol = new Solution();\n`;

    // Call method and print result
    const argsList = parsedParams.map(p => p.name).join(", ");
    if (returnType.includes("List<List<Integer>>")) {
      mainClass += `            List<List<Integer>> res = sol.${methodName}(${argsList});\n`;
      mainClass += `            System.out.print("[");\n`;
      mainClass += `            for (int i = 0; i < res.size(); i++) {\n`;
      mainClass += `                System.out.print("   [");\n`;
      mainClass += `                List<Integer> sub = res.get(i);\n`;
      mainClass += `                for (int j = 0; j < sub.size(); j++) {\n`;
      mainClass += `                    System.out.print(sub.get(j));\n`;
      mainClass += `                    if (j + 1 < sub.size()) System.out.print(",");\n`;
      mainClass += `                }\n`;
      mainClass += `                System.out.print("]");\n`;
      mainClass += `                if (i + 1 < res.size()) System.out.print(",");\n`;
      mainClass += `            }\n`;
      mainClass += `            System.out.print(" ]");\n`;
    } else if (returnType.includes("List<Integer>")) {
      mainClass += `            List<Integer> res = sol.${methodName}(${argsList});\n`;
      mainClass += `            System.out.print("[");\n`;
      mainClass += `            for (int i = 0; i < res.size(); i++) {\n`;
      mainClass += `                System.out.print(res.get(i));\n`;
      mainClass += `                if (i + 1 < res.size()) System.out.print(",");\n`;
      mainClass += `            }\n`;
      mainClass += `            System.out.print("]");\n`;
    } else if (returnType.includes("int[]")) {
      mainClass += `            int[] res = sol.${methodName}(${argsList});\n`;
      mainClass += `            System.out.print("[");\n`;
      mainClass += `            for (int i = 0; i < res.length; i++) {\n`;
      mainClass += `                System.out.print(res[i]);\n`;
      mainClass += `                if (i + 1 < res.length) System.out.print(",");\n`;
      mainClass += `            }\n`;
      mainClass += `            System.out.print("]");\n`;
    } else {
      mainClass += `            System.out.print(sol.${methodName}(${argsList}));\n`;
    }

    mainClass += `        }\n    }\n}\n`;

    // Prefix imports if missing
    let finalCode = "";
    if (!code.includes("import java.util.")) {
      finalCode += "import java.util.*;\nimport java.io.*;\n";
    }
    finalCode += code + "\n" + mainClass;
    return finalCode;
  }

  if (language === "javascript" || language === "js") {
    let methodName = "";
    let isClass = false;
    let params = [];

    // Check if startCode has a class
    if (startCode.includes("class Solution")) {
      isClass = true;
      const classMatch = startCode.match(/class\s+Solution\s*\{[\s\S]*?(\w+)\s*\(([^)]*)\)/);
      if (classMatch) {
        methodName = classMatch[1].trim();
        params = classMatch[2].split(",").map(p => p.trim()).filter(Boolean);
      }
    } else {
      // Try functional style: var maxSubArray = function(nums)
      const funcMatch = startCode.match(/(?:var|let|const)?\s*(\w+)\s*=\s*function\s*\(([^)]*)\)/);
      if (funcMatch) {
        methodName = funcMatch[1].trim();
        params = funcMatch[2].split(",").map(p => p.trim()).filter(Boolean);
      } else {
        // Try standard function: function maxSubArray(nums)
        const stdFuncMatch = startCode.match(/function\s+(\w+)\s*\(([^)]*)\)/);
        if (stdFuncMatch) {
          methodName = stdFuncMatch[1].trim();
          params = stdFuncMatch[2].split(",").map(p => p.trim()).filter(Boolean);
        }
      }
    }

    if (!methodName) return code;

    let helperJS = `
const fs = require('fs');
const input = fs.readFileSync(0, 'utf-8').trim();

function parseArray(input, name) {
    const namePos = input.indexOf(name);
    const start = input.indexOf('[', namePos === -1 ? 0 : namePos);
    const end = input.indexOf(']', namePos === -1 ? 0 : namePos);
    if (start !== -1 && end !== -1 && end > start) {
        const sub = input.substring(start + 1, end).trim();
        if (!sub) return [];
        return sub.split(',').map(x => parseInt(x.trim()));
    }
    return [];
}

function parseIntParam(input, name) {
    const re = new RegExp(name + '\\\\s*=\\\\s*(-?\\\\d+)');
    const match = input.match(re);
    if (match) return parseInt(match[1]);
    const namePos = input.indexOf(name);
    if (namePos !== -1) {
        const sub = input.substring(namePos);
        const matchNum = sub.match(/-?\\\\d+/);
        if (matchNum) return parseInt(matchNum[0]);
    }
    const matchNum = input.match(/-?\\\\d+/);
    if (matchNum) return parseInt(matchNum[0]);
    return 0;
}
`;

    // Parse parameters
    params.forEach(p => {
      helperJS += `const ${p} = input.includes('[') && input.indexOf('[') < input.indexOf('${p}') ? parseArray(input, "${p}") : (input.includes('${p}') ? parseIntParam(input, "${p}") : (input.includes('[') ? parseArray(input, "${p}") : parseIntParam(input, "${p}")));\n`;
    });

    if (isClass) {
      helperJS += `const sol = new Solution();\nconst res = sol.${methodName}(${params.join(", ")});\n`;
    } else {
      helperJS += `const res = ${methodName}(${params.join(", ")});\n`;
    }

    helperJS += `if (Array.isArray(res) && res.length > 0 && Array.isArray(res[0])) {
    let s = "[";
    for (let i = 0; i < res.length; i++) {
        s += "   [" + res[i].join(",") + "]";
        if (i + 1 < res.length) s += ",";
    }
    s += " ]";
    console.log(s);
} else if (Array.isArray(res)) {
    console.log("[" + res.join(",") + "]");
} else {
    console.log(res);
}
`;

    return code + "\n" + helperJS;
  }

  return code;
};

const submitCode = async (req, res) => {
  try {
    const userId = req.user._id;
    const problemId = req.params.id;
    let { code, language } = req.body;

    if (!userId || !code || !language || !problemId) {
      return res.status(400).json({ error: "Some field is missing" });
    }

    if (language === "cpp") language = "c++";

    const problemResult = await Problem.findById(problemId);

    const submittedResult = await submission.create({
      userId,
      problemId,
      language,
      code,
      status: "pending",
      testCasesTotal: problemResult.hiddenTestCases.length,
    });

    const languageId = getLanguageById(language);

    const wrappedCode = wrapCode(code, language, problemResult);

    const submissions = problemResult.hiddenTestCases.map((testcase) => ({
      source_code: wrappedCode,
      language_id: languageId,
      stdin: testcase.input,
      expected_output: testcase.output,
    }));

    const submitResult = await submitBatch(submissions);
    const resultToken = submitResult.map((value) => value.token);
    const testResult = await submitToken(resultToken);

    let memory = 0;
    let runtime = 0;
    let status = "accepted";
    let testCasesPassed = 0;
    let errorMessage = null;

    for (const test of testResult) {
      if (test.status_id == 3) {
        testCasesPassed++;
        runtime += parseInt(test.time);
        memory = Math.max(memory, test.memory);
      } else {
        status = test.status_id == 4 ? "error" : (test.status_id == 6 ? "compilation_error" : "wrong");
        errorMessage = test.compile_output || test.stderr || test.message || "Execution Error";
      }
    }

    submittedResult.status = status;
    submittedResult.testCasesPassed = testCasesPassed;
    submittedResult.errorMessage = errorMessage;
    submittedResult.runtime = runtime;
    submittedResult.memory = memory;

    await submittedResult.save();

    if (!req.user.problemSolved.includes(problemId)) {
      req.user.problemSolved.push(problemId);
      await req.user.save();
    }

    res.status(201).json({
      accepted: status === "accepted",
      status,
      totalTestCases: submittedResult.testCasesTotal,
      passedTestCases: testCasesPassed,
      runtime,
      memory,
      errorMessage,
    });
  } catch (err) {
    res.status(500).json({
      message: "Internal server error",
      error: err.message || err.toString(),
    });
  }
};

const runCode = async (req, res) => {
  //
  try {
    const userId = req.user._id;
    const problemId = req.params.id;

    let { code, language } = req.body;

    if (!userId || !code || !problemId || !language)
      return res.status(400).send("Some field missing");

    //    Fetch the problem from database
    const problem = await Problem.findById(problemId);
    //    testcases(Hidden)
    if (language === "cpp") language = "c++";

    //    Judge0 code ko submit karna hai

    const languageId = getLanguageById(language);

    const wrappedCode = wrapCode(code, language, problem);

    const submissions = problem.visibleTestCases.map((testcase) => ({
      source_code: wrappedCode,
      language_id: languageId,
      stdin: testcase.input,
      expected_output: testcase.output,
    }));

    const submitResult = await submitBatch(submissions);

    const resultToken = submitResult.map((value) => value.token);

    const testResult = await submitToken(resultToken);

    let testCasesPassed = 0;
    let runtime = 0;
    let memory = 0;
    let status = true;
    let errorMessage = null;

    for (const test of testResult) {
      if (test.status_id == 3) {
        testCasesPassed++;
        runtime = runtime + parseFloat(test.time);
        memory = Math.max(memory, test.memory);
      } else {
        if (test.status_id == 4) {
          status = false;
          errorMessage = test.stderr;
        } else {
          status = false;
          errorMessage = test.stderr;
        }
      }
    }

    res.status(201).json({
      success: status,
      testCases: testResult,
      runtime,
      memory,
    });
  } catch (err) {
    res.status(500).send("Internal Server Error " + err);
  }
};

module.exports = { submitCode, runCode };
