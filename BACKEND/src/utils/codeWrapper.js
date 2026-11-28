/**
 * Wraps user-submitted LeetCode-style solutions (C++, Java, JavaScript) with an
 * executable harness that parses stdin test cases and formats stdout results.
 */

const hasMainEntry = (code) =>
  /\bint\s+main\s*\(/.test(code) ||
  /\bvoid\s+main\s*\(/.test(code) ||
  /public\s+static\s+void\s+main\s*\(/.test(code);

const normalizeWhitespaceOutsideQuotes = (str) => {
  let out = "";
  let inQuotes = false;
  let escapeNext = false;

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (escapeNext) {
      out += ch;
      escapeNext = false;
      continue;
    }
    if (ch === "\\" && inQuotes) {
      out += ch;
      escapeNext = true;
      continue;
    }
    if (ch === '"') {
      inQuotes = !inQuotes;
      out += ch;
      continue;
    }
    if (!inQuotes && /\s/.test(ch)) {
      continue;
    }
    out += ch;
  }
  return out;
};

const outputsMatch = (actual, expected) => {
  const a = (actual || "").replace(/\r\n/g, "\n").trim();
  const e = (expected || "").replace(/\r\n/g, "\n").trim();
  if (a === e) return true;
  if (!a || !e) return false;

  // Normalize formatting whitespace around brackets/commas when comparing structured outputs
  if (
    a.startsWith("[") ||
    e.startsWith("[") ||
    a.startsWith("{") ||
    e.startsWith("{")
  ) {
    return (
      normalizeWhitespaceOutsideQuotes(a) ===
      normalizeWhitespaceOutsideQuotes(e)
    );
  }
  return false;
};

const splitParams = (paramsStr) => {
  const params = [];
  let depth = 0;
  let current = "";
  for (const ch of paramsStr) {
    if (ch === "<" || ch === "(" || ch === "[") depth++;
    else if (ch === ">" || ch === ")" || ch === "]") depth--;
    if (ch === "," && depth === 0) {
      if (current.trim()) params.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim()) params.push(current.trim());
  return params;
};

const parseTypedParams = (paramsStr) => {
  return splitParams(paramsStr).map((raw) => {
    const cleaned = raw.replace(/=.*$/, "").trim();
    const match = cleaned.match(/^([\s\S]*?)([A-Za-z_]\w*)$/);
    if (!match) return { type: cleaned, name: "arg" };
    return {
      type: match[1].replace(/\s+/g, " ").trim(),
      name: match[2].trim(),
    };
  });
};

const extractCppSignature = (source) => {
  const classBody = source.match(/class\s+Solution\s*\{([\s\S]*)/);
  const target = classBody ? classBody[1] : source;
  const regex =
    /(?:public\s*:|private\s*:|protected\s*:|\s)*(?:static\s+|inline\s+|virtual\s+)?([\w:<>\s,*&]+?)\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*(?:const\s*)?\{/g;
  let m;
  while ((m = regex.exec(target)) !== null) {
    const returnType = m[1].replace(/\b(public|private|protected)\s*:/g, "").trim();
    const methodName = m[2].trim();
    if (
      methodName === "Solution" ||
      returnType === "class" ||
      returnType === "struct" ||
      returnType === "return" ||
      ["if", "for", "while", "switch"].includes(methodName)
    ) {
      continue;
    }
    return {
      returnType,
      methodName,
      params: parseTypedParams(m[3]),
    };
  }
  return null;
};

const extractJavaSignature = (source) => {
  const classBody = source.match(/class\s+Solution\s*\{([\s\S]*)/);
  const target = classBody ? classBody[1] : source;
  const regex =
    /(?:public|private|protected)?\s*(?:static\s+)?([\w<>\[\],\s]+?)\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*(?:throws\s+[\w,\s]+)?\{/g;
  let m;
  while ((m = regex.exec(target)) !== null) {
    const returnType = m[1].trim();
    const methodName = m[2].trim();
    if (
      methodName === "Solution" ||
      returnType === "class" ||
      returnType === "interface" ||
      ["if", "for", "while", "switch"].includes(methodName)
    ) {
      continue;
    }
    return {
      returnType,
      methodName,
      params: parseTypedParams(m[3]),
    };
  }
  return null;
};

const extractJsSignature = (source) => {
  if (source.includes("class Solution")) {
    const m = source.match(/class\s+Solution\s*\{[\s\S]*?([A-Za-z_$][\w$]*)\s*\(([^)]*)\)\s*\{/);
    if (m && m[1] !== "constructor") {
      return {
        isClass: true,
        methodName: m[1].trim(),
        params: splitParams(m[2]).map((p) => p.replace(/=.*$/, "").trim()),
      };
    }
  }
  const fnExpr = source.match(
    /(?:var|let|const)?\s*([A-Za-z_$][\w$]*)\s*=\s*(?:async\s+)?function\s*\(([^)]*)\)/
  );
  if (fnExpr) {
    return {
      isClass: false,
      methodName: fnExpr[1].trim(),
      params: splitParams(fnExpr[2]).map((p) => p.replace(/=.*$/, "").trim()),
    };
  }
  const arrowFn = source.match(
    /(?:var|let|const)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s+)?\(([^)]*)\)\s*=>/
  );
  if (arrowFn) {
    return {
      isClass: false,
      methodName: arrowFn[1].trim(),
      params: splitParams(arrowFn[2]).map((p) => p.replace(/=.*$/, "").trim()),
    };
  }
  const fnDecl = source.match(
    /(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)/
  );
  if (fnDecl) {
    return {
      isClass: false,
      methodName: fnDecl[1].trim(),
      params: splitParams(fnDecl[2]).map((p) => p.replace(/=.*$/, "").trim()),
    };
  }
  return null;
};

const normalizeType = (typeStr) => typeStr.replace(/[&*\s]/g, "");

const wrapCpp = (code, startCode) => {
  const sig = extractCppSignature(startCode) || extractCppSignature(code);
  if (!sig) return code;

  const { returnType, methodName, params } = sig;
  const usesListNode =
    /\bListNode\b/.test(code) ||
    /\bListNode\b/.test(startCode) ||
    params.some((p) => p.type.includes("ListNode")) ||
    returnType.includes("ListNode");
  const usesTreeNode =
    /\bTreeNode\b/.test(code) ||
    /\bTreeNode\b/.test(startCode) ||
    params.some((p) => p.type.includes("TreeNode")) ||
    returnType.includes("TreeNode");

  let prefix = `#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <algorithm>
#include <queue>
#include <stack>
#include <unordered_map>
#include <unordered_set>
#include <map>
#include <set>
#include <climits>
#include <cmath>
#include <cctype>
using namespace std;
`;

  if (usesListNode && !/struct\s+ListNode|class\s+ListNode/.test(code)) {
    prefix += `
struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int x) : val(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : val(x), next(next) {}
};
`;
  }

  if (usesTreeNode && !/struct\s+TreeNode|class\s+TreeNode/.test(code)) {
    prefix += `
struct TreeNode {
    int val;
    TreeNode *left;
    TreeNode *right;
    TreeNode() : val(0), left(nullptr), right(nullptr) {}
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
    TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
};
`;
  }

  const helpers = `
static string _trim(const string& s) {
    size_t l = 0, r = s.size();
    while (l < r && isspace((unsigned char)s[l])) l++;
    while (r > l && isspace((unsigned char)s[r - 1])) r--;
    return s.substr(l, r - l);
}

static string _readBracketExpr(const string& s, size_t pos) {
    int depth = 0;
    bool inQ = false;
    for (size_t i = pos; i < s.size(); i++) {
        if (s[i] == '"' && (i == 0 || s[i - 1] != '\\\\')) inQ = !inQ;
        if (!inQ) {
            if (s[i] == '[') depth++;
            else if (s[i] == ']') {
                depth--;
                if (depth == 0) return s.substr(pos, i - pos + 1);
            }
        }
    }
    return "[]";
}

static string _readQuotedExpr(const string& s, size_t pos) {
    string res;
    for (size_t i = pos + 1; i < s.size(); i++) {
        if (s[i] == '\\\\' && i + 1 < s.size()) {
            res += s[i + 1];
            i++;
        } else if (s[i] == '"') {
            return res;
        } else {
            res += s[i];
        }
    }
    return res;
}

static string _extractParam(const string& input, const string& name, int idx) {
    size_t pos = 0;
    while (pos < input.size()) {
        size_t found = input.find(name, pos);
        if (found == string::npos) break;
        bool leftOk = (found == 0 || (!isalnum((unsigned char)input[found - 1]) && input[found - 1] != '_'));
        size_t after = found + name.size();
        bool rightOk = (after < input.size() && (isspace((unsigned char)input[after]) || input[after] == '='));
        if (leftOk && rightOk) {
            size_t eq = after;
            while (eq < input.size() && isspace((unsigned char)input[eq])) eq++;
            if (eq < input.size() && input[eq] == '=') {
                size_t valStart = eq + 1;
                while (valStart < input.size() && isspace((unsigned char)input[valStart])) valStart++;
                if (valStart >= input.size()) return "";
                if (input[valStart] == '[') return _readBracketExpr(input, valStart);
                if (input[valStart] == '"') return "\\"" + _readQuotedExpr(input, valStart) + "\\"";
                size_t valEnd = valStart;
                while (valEnd < input.size() && input[valEnd] != ',' && input[valEnd] != '\\n' && input[valEnd] != '\\r') valEnd++;
                return _trim(input.substr(valStart, valEnd - valStart));
            }
        }
        pos = found + 1;
    }

    // Positional fallback (e.g. "2 3" or "[1,2,3]\\n2")
    vector<string> tokens;
    size_t i = 0;
    while (i < input.size()) {
        while (i < input.size() && (isspace((unsigned char)input[i]) || input[i] == ',')) i++;
        if (i >= input.size()) break;
        if (input[i] == '[') {
            string expr = _readBracketExpr(input, i);
            tokens.push_back(expr);
            i += expr.size();
        } else if (input[i] == '"') {
            size_t j = i + 1;
            while (j < input.size() && (input[j] != '"' || input[j - 1] == '\\\\')) j++;
            if (j < input.size()) j++;
            tokens.push_back(input.substr(i, j - i));
            i = j;
        } else {
            size_t j = i;
            while (j < input.size() && !isspace((unsigned char)input[j]) && input[j] != ',') j++;
            tokens.push_back(input.substr(i, j - i));
            i = j;
        }
    }
    if (idx >= 0 && idx < (int)tokens.size()) return tokens[idx];
    return "";
}

static vector<string> _splitTopLevel(const string& arr) {
    vector<string> items;
    string s = _trim(arr);
    if (s.size() < 2 || s.front() != '[' || s.back() != ']') return items;
    string inner = _trim(s.substr(1, s.size() - 2));
    if (inner.empty()) return items;
    int depth = 0;
    bool inQ = false;
    size_t start = 0;
    for (size_t i = 0; i < inner.size(); i++) {
        if (inner[i] == '"' && (i == 0 || inner[i - 1] != '\\\\')) inQ = !inQ;
        if (!inQ) {
            if (inner[i] == '[') depth++;
            else if (inner[i] == ']') depth--;
            else if (inner[i] == ',' && depth == 0) {
                items.push_back(_trim(inner.substr(start, i - start)));
                start = i + 1;
            }
        }
    }
    items.push_back(_trim(inner.substr(start)));
    return items;
}

static string _unquote(const string& s) {
    string t = _trim(s);
    if (t.size() >= 2 && t.front() == '"' && t.back() == '"') {
        return t.substr(1, t.size() - 2);
    }
    return t;
}

static int _parseInt(const string& s) { return s.empty() ? 0 : stoi(s); }
static long long _parseLong(const string& s) { return s.empty() ? 0LL : stoll(s); }
static double _parseDouble(const string& s) { return s.empty() ? 0.0 : stod(s); }
static bool _parseBool(const string& s) { return _trim(s) == "true" || _trim(s) == "1"; }

static vector<int> _parseVecInt(const string& s) {
    vector<int> res;
    for (const auto& tok : _splitTopLevel(s)) if (!tok.empty()) res.push_back(stoi(tok));
    return res;
}
static vector<long long> _parseVecLong(const string& s) {
    vector<long long> res;
    for (const auto& tok : _splitTopLevel(s)) if (!tok.empty()) res.push_back(stoll(tok));
    return res;
}
static vector<double> _parseVecDouble(const string& s) {
    vector<double> res;
    for (const auto& tok : _splitTopLevel(s)) if (!tok.empty()) res.push_back(stod(tok));
    return res;
}
static vector<string> _parseVecString(const string& s) {
    vector<string> res;
    for (const auto& tok : _splitTopLevel(s)) res.push_back(_unquote(tok));
    return res;
}
static vector<char> _parseVecChar(const string& s) {
    vector<char> res;
    for (const auto& tok : _splitTopLevel(s)) {
        string u = _unquote(tok);
        if (!u.empty()) res.push_back(u[0]);
    }
    return res;
}
static vector<vector<int>> _parseVecVecInt(const string& s) {
    vector<vector<int>> res;
    for (const auto& tok : _splitTopLevel(s)) res.push_back(_parseVecInt(tok));
    return res;
}
static vector<vector<string>> _parseVecVecString(const string& s) {
    vector<vector<string>> res;
    for (const auto& tok : _splitTopLevel(s)) res.push_back(_parseVecString(tok));
    return res;
}
`;

  let extraHelpers = "";
  if (usesListNode) {
    extraHelpers += `
static ListNode* _parseListNode(const string& s) {
    vector<int> vals = _parseVecInt(s);
    ListNode dummy(0);
    ListNode* cur = &dummy;
    for (int v : vals) {
        cur->next = new ListNode(v);
        cur = cur->next;
    }
    return dummy.next;
}
static void _printListNode(ListNode* head) {
    cout << "[";
    bool first = true;
    while (head) {
        if (!first) cout << ",";
        cout << head->val;
        first = false;
        head = head->next;
    }
    cout << "]";
}
`;
  }
  if (usesTreeNode) {
    extraHelpers += `
static TreeNode* _parseTreeNode(const string& s) {
    vector<string> vals = _splitTopLevel(s);
    if (vals.empty() || vals[0] == "null") return nullptr;
    TreeNode* root = new TreeNode(stoi(vals[0]));
    queue<TreeNode*> q;
    q.push(root);
    size_t i = 1;
    while (!q.empty() && i < vals.size()) {
        TreeNode* cur = q.front();
        q.pop();
        if (i < vals.size() && vals[i] != "null") {
            cur->left = new TreeNode(stoi(vals[i]));
            q.push(cur->left);
        }
        i++;
        if (i < vals.size() && vals[i] != "null") {
            cur->right = new TreeNode(stoi(vals[i]));
            q.push(cur->right);
        }
        i++;
    }
    return root;
}
static void _printTreeNode(TreeNode* root) {
    if (!root) { cout << "[]"; return; }
    vector<string> out;
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        TreeNode* cur = q.front();
        q.pop();
        if (cur) {
            out.push_back(to_string(cur->val));
            q.push(cur->left);
            q.push(cur->right);
        } else {
            out.push_back("null");
        }
    }
    while (!out.empty() && out.back() == "null") out.pop_back();
    cout << "[";
    for (size_t i = 0; i < out.size(); i++) {
        if (i > 0) cout << ",";
        cout << out[i];
    }
    cout << "]";
}
`;
  }

  const printers = `
static void _printVal(int v) { cout << v; }
static void _printVal(long long v) { cout << v; }
static void _printVal(double v) { cout << v; }
static void _printVal(bool v) { cout << (v ? "true" : "false"); }
static void _printVal(const string& v) { cout << v; }
static void _printVal(const vector<int>& v) {
    cout << "[";
    for (size_t i = 0; i < v.size(); i++) { if (i) cout << ","; cout << v[i]; }
    cout << "]";
}
static void _printVal(const vector<long long>& v) {
    cout << "[";
    for (size_t i = 0; i < v.size(); i++) { if (i) cout << ","; cout << v[i]; }
    cout << "]";
}
static void _printVal(const vector<double>& v) {
    cout << "[";
    for (size_t i = 0; i < v.size(); i++) { if (i) cout << ","; cout << v[i]; }
    cout << "]";
}
static void _printVal(const vector<string>& v) {
    cout << "[";
    for (size_t i = 0; i < v.size(); i++) { if (i) cout << ","; cout << "\\"" << v[i] << "\\""; }
    cout << "]";
}
static void _printVal(const vector<char>& v) {
    cout << "[";
    for (size_t i = 0; i < v.size(); i++) { if (i) cout << ","; cout << "\\"" << v[i] << "\\""; }
    cout << "]";
}
static void _printVal(const vector<vector<int>>& v) {
    cout << "[";
    for (size_t i = 0; i < v.size(); i++) { if (i) cout << ","; _printVal(v[i]); }
    cout << "]";
}
static void _printVal(const vector<vector<string>>& v) {
    cout << "[";
    for (size_t i = 0; i < v.size(); i++) { if (i) cout << ","; _printVal(v[i]); }
    cout << "]";
}
`;

  let mainBody = `
int main() {
    ostringstream _oss;
    _oss << cin.rdbuf();
    string input = _oss.str();
`;

  params.forEach((p, idx) => {
    const nt = normalizeType(p.type);
    const rawVar = `_raw_${p.name}_${idx}`;
    mainBody += `    string ${rawVar} = _extractParam(input, "${p.name}", ${idx});\n`;
    if (nt.includes("ListNode")) {
      mainBody += `    ListNode* ${p.name} = _parseListNode(${rawVar});\n`;
    } else if (nt.includes("TreeNode")) {
      mainBody += `    TreeNode* ${p.name} = _parseTreeNode(${rawVar});\n`;
    } else if (nt.includes("vector<vector<int>>")) {
      mainBody += `    vector<vector<int>> ${p.name} = _parseVecVecInt(${rawVar});\n`;
    } else if (nt.includes("vector<vector<string>>")) {
      mainBody += `    vector<vector<string>> ${p.name} = _parseVecVecString(${rawVar});\n`;
    } else if (nt.includes("vector<int>")) {
      mainBody += `    vector<int> ${p.name} = _parseVecInt(${rawVar});\n`;
    } else if (nt.includes("vector<long")) {
      mainBody += `    vector<long long> ${p.name} = _parseVecLong(${rawVar});\n`;
    } else if (nt.includes("vector<double>")) {
      mainBody += `    vector<double> ${p.name} = _parseVecDouble(${rawVar});\n`;
    } else if (nt.includes("vector<string>")) {
      mainBody += `    vector<string> ${p.name} = _parseVecString(${rawVar});\n`;
    } else if (nt.includes("vector<char>")) {
      mainBody += `    vector<char> ${p.name} = _parseVecChar(${rawVar});\n`;
    } else if (nt === "string") {
      mainBody += `    string ${p.name} = _unquote(${rawVar});\n`;
    } else if (nt === "bool") {
      mainBody += `    bool ${p.name} = _parseBool(${rawVar});\n`;
    } else if (nt === "double" || nt === "float") {
      mainBody += `    double ${p.name} = _parseDouble(${rawVar});\n`;
    } else if (nt.includes("long")) {
      mainBody += `    long long ${p.name} = _parseLong(${rawVar});\n`;
    } else {
      mainBody += `    int ${p.name} = _parseInt(${rawVar});\n`;
    }
  });

  const argsList = params.map((p) => p.name).join(", ");
  mainBody += `    Solution sol;\n`;

  const retNorm = normalizeType(returnType);
  if (retNorm === "void") {
    mainBody += `    sol.${methodName}(${argsList});\n`;
    if (params.length > 0) {
      if (params[0].type.includes("ListNode")) {
        mainBody += `    _printListNode(${params[0].name});\n`;
      } else if (params[0].type.includes("TreeNode")) {
        mainBody += `    _printTreeNode(${params[0].name});\n`;
      } else {
        mainBody += `    _printVal(${params[0].name});\n`;
      }
    }
  } else if (retNorm.includes("ListNode")) {
    mainBody += `    ListNode* res = sol.${methodName}(${argsList});\n`;
    mainBody += `    _printListNode(res);\n`;
  } else if (retNorm.includes("TreeNode")) {
    mainBody += `    TreeNode* res = sol.${methodName}(${argsList});\n`;
    mainBody += `    _printTreeNode(res);\n`;
  } else {
    mainBody += `    auto res = sol.${methodName}(${argsList});\n`;
    mainBody += `    _printVal(res);\n`;
  }
  mainBody += `    return 0;\n}\n`;

  return prefix + helpers + extraHelpers + printers + "\n" + code + "\n" + mainBody;
};

const wrapJava = (code, startCode) => {
  const sig = extractJavaSignature(startCode) || extractJavaSignature(code);
  if (!sig) return code;

  const { returnType, methodName, params } = sig;
  const usesListNode =
    /\bListNode\b/.test(code) ||
    /\bListNode\b/.test(startCode) ||
    params.some((p) => p.type.includes("ListNode")) ||
    returnType.includes("ListNode");
  const usesTreeNode =
    /\bTreeNode\b/.test(code) ||
    /\bTreeNode\b/.test(startCode) ||
    params.some((p) => p.type.includes("TreeNode")) ||
    returnType.includes("TreeNode");

  // Single-file Main.java cannot declare `public class Solution` alongside `public class Main`
  // and all import statements must appear before any class declaration.
  const userImports = new Set(["import java.util.*;", "import java.io.*;"]);
  const sanitizedCode = code
    .replace(/\bpublic\s+class\s+Solution\b/g, "class Solution")
    .split("\n")
    .filter((line) => {
      const trimmed = line.trim();
      if (/^import\s+[\w.*]+\s*;$/.test(trimmed)) {
        userImports.add(trimmed);
        return false;
      }
      return true;
    })
    .join("\n");

  let top = Array.from(userImports).join("\n") + "\n\n";

  if (usesListNode && !/\bclass\s+ListNode\b/.test(sanitizedCode)) {
    top += `class ListNode {
    int val;
    ListNode next;
    ListNode() {}
    ListNode(int val) { this.val = val; }
    ListNode(int val, ListNode next) { this.val = val; this.next = next; }
}
`;
  }

  if (usesTreeNode && !/\bclass\s+TreeNode\b/.test(sanitizedCode)) {
    top += `class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;
    TreeNode() {}
    TreeNode(int val) { this.val = val; }
    TreeNode(int val, TreeNode left, TreeNode right) { this.val = val; this.left = left; this.right = right; }
}
`;
  }

  let mainClass = `
public class Main {
    private static String _readBracketExpr(String s, int pos) {
        int depth = 0;
        boolean inQ = false;
        for (int i = pos; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '"' && (i == 0 || s.charAt(i - 1) != '\\\\')) inQ = !inQ;
            if (!inQ) {
                if (c == '[') depth++;
                else if (c == ']') {
                    depth--;
                    if (depth == 0) return s.substring(pos, i + 1);
                }
            }
        }
        return "[]";
    }

    private static String _readQuotedExpr(String s, int pos) {
        StringBuilder sb = new StringBuilder();
        for (int i = pos + 1; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '\\\\' && i + 1 < s.length()) {
                sb.append(s.charAt(i + 1));
                i++;
            } else if (c == '"') {
                return sb.toString();
            } else {
                sb.append(c);
            }
        }
        return sb.toString();
    }

    private static String _extractParam(String input, String name, int idx) {
        int pos = 0;
        while (pos < input.length()) {
            int found = input.indexOf(name, pos);
            if (found == -1) break;
            boolean leftOk = (found == 0 || (!Character.isLetterOrDigit(input.charAt(found - 1)) && input.charAt(found - 1) != '_'));
            int after = found + name.length();
            boolean rightOk = (after < input.length() && (Character.isWhitespace(input.charAt(after)) || input.charAt(after) == '='));
            if (leftOk && rightOk) {
                int eq = after;
                while (eq < input.length() && Character.isWhitespace(input.charAt(eq))) eq++;
                if (eq < input.length() && input.charAt(eq) == '=') {
                    int valStart = eq + 1;
                    while (valStart < input.length() && Character.isWhitespace(input.charAt(valStart))) valStart++;
                    if (valStart >= input.length()) return "";
                    if (input.charAt(valStart) == '[') return _readBracketExpr(input, valStart);
                    if (input.charAt(valStart) == '"') return "\\"" + _readQuotedExpr(input, valStart) + "\\"";
                    int valEnd = valStart;
                    while (valEnd < input.length() && input.charAt(valEnd) != ',' && input.charAt(valEnd) != '\\n' && input.charAt(valEnd) != '\\r') valEnd++;
                    return input.substring(valStart, valEnd).trim();
                }
            }
            pos = found + 1;
        }

        List<String> tokens = new ArrayList<>();
        int i = 0;
        while (i < input.length()) {
            while (i < input.length() && (Character.isWhitespace(input.charAt(i)) || input.charAt(i) == ',')) i++;
            if (i >= input.length()) break;
            if (input.charAt(i) == '[') {
                String expr = _readBracketExpr(input, i);
                tokens.add(expr);
                i += expr.length();
            } else if (input.charAt(i) == '"') {
                int j = i + 1;
                while (j < input.length() && (input.charAt(j) != '"' || input.charAt(j - 1) == '\\\\')) j++;
                if (j < input.length()) j++;
                tokens.add(input.substring(i, j));
                i = j;
            } else {
                int j = i;
                while (j < input.length() && !Character.isWhitespace(input.charAt(j)) && input.charAt(j) != ',') j++;
                tokens.add(input.substring(i, j));
                i = j;
            }
        }
        return (idx >= 0 && idx < tokens.size()) ? tokens.get(idx) : "";
    }

    private static List<String> _splitTopLevel(String arr) {
        List<String> items = new ArrayList<>();
        String s = arr.trim();
        if (s.length() < 2 || s.charAt(0) != '[' || s.charAt(s.length() - 1) != ']') return items;
        String inner = s.substring(1, s.length() - 1).trim();
        if (inner.isEmpty()) return items;
        int depth = 0;
        boolean inQ = false;
        int start = 0;
        for (int i = 0; i < inner.length(); i++) {
            char c = inner.charAt(i);
            if (c == '"' && (i == 0 || inner.charAt(i - 1) != '\\\\')) inQ = !inQ;
            if (!inQ) {
                if (c == '[') depth++;
                else if (c == ']') depth--;
                else if (c == ',' && depth == 0) {
                    items.add(inner.substring(start, i).trim());
                    start = i + 1;
                }
            }
        }
        items.add(inner.substring(start).trim());
        return items;
    }

    private static String _unquote(String s) {
        String t = s.trim();
        if (t.length() >= 2 && t.startsWith("\\"") && t.endsWith("\\"")) {
            return t.substring(1, t.length() - 1);
        }
        return t;
    }

    private static int[] _parseIntArr(String s) {
        List<String> items = _splitTopLevel(s);
        int[] res = new int[items.size()];
        for (int i = 0; i < items.size(); i++) res[i] = Integer.parseInt(items.get(i));
        return res;
    }

    private static long[] _parseLongArr(String s) {
        List<String> items = _splitTopLevel(s);
        long[] res = new long[items.size()];
        for (int i = 0; i < items.size(); i++) res[i] = Long.parseLong(items.get(i));
        return res;
    }

    private static double[] _parseDoubleArr(String s) {
        List<String> items = _splitTopLevel(s);
        double[] res = new double[items.size()];
        for (int i = 0; i < items.size(); i++) res[i] = Double.parseDouble(items.get(i));
        return res;
    }

    private static String[] _parseStringArr(String s) {
        List<String> items = _splitTopLevel(s);
        String[] res = new String[items.size()];
        for (int i = 0; i < items.size(); i++) res[i] = _unquote(items.get(i));
        return res;
    }

    private static char[] _parseCharArr(String s) {
        List<String> items = _splitTopLevel(s);
        char[] res = new char[items.size()];
        for (int i = 0; i < items.size(); i++) {
            String u = _unquote(items.get(i));
            res[i] = u.isEmpty() ? '\\0' : u.charAt(0);
        }
        return res;
    }

    private static List<Integer> _parseIntList(String s) {
        List<Integer> res = new ArrayList<>();
        for (String item : _splitTopLevel(s)) res.add(Integer.parseInt(item));
        return res;
    }

    private static List<String> _parseStringList(String s) {
        List<String> res = new ArrayList<>();
        for (String item : _splitTopLevel(s)) res.add(_unquote(item));
        return res;
    }

    private static int[][] _parseInt2D(String s) {
        List<String> rows = _splitTopLevel(s);
        int[][] res = new int[rows.size()][];
        for (int i = 0; i < rows.size(); i++) res[i] = _parseIntArr(rows.get(i));
        return res;
    }

    private static List<List<Integer>> _parseIntList2D(String s) {
        List<List<Integer>> res = new ArrayList<>();
        for (String row : _splitTopLevel(s)) res.add(_parseIntList(row));
        return res;
    }
`;

  if (usesListNode) {
    mainClass += `
    private static ListNode _parseListNode(String s) {
        int[] vals = _parseIntArr(s);
        ListNode dummy = new ListNode(0);
        ListNode cur = dummy;
        for (int v : vals) {
            cur.next = new ListNode(v);
            cur = cur.next;
        }
        return dummy.next;
    }

    private static void _printListNode(ListNode head) {
        StringBuilder sb = new StringBuilder("[");
        boolean first = true;
        while (head != null) {
            if (!first) sb.append(",");
            sb.append(head.val);
            first = false;
            head = head.next;
        }
        sb.append("]");
        System.out.print(sb.toString());
    }
`;
  }

  if (usesTreeNode) {
    mainClass += `
    private static TreeNode _parseTreeNode(String s) {
        List<String> vals = _splitTopLevel(s);
        if (vals.isEmpty() || vals.get(0).equals("null")) return null;
        TreeNode root = new TreeNode(Integer.parseInt(vals.get(0)));
        Queue<TreeNode> q = new LinkedList<>();
        q.offer(root);
        int i = 1;
        while (!q.isEmpty() && i < vals.size()) {
            TreeNode cur = q.poll();
            if (i < vals.size() && !vals.get(i).equals("null")) {
                cur.left = new TreeNode(Integer.parseInt(vals.get(i)));
                q.offer(cur.left);
            }
            i++;
            if (i < vals.size() && !vals.get(i).equals("null")) {
                cur.right = new TreeNode(Integer.parseInt(vals.get(i)));
                q.offer(cur.right);
            }
            i++;
        }
        return root;
    }

    private static void _printTreeNode(TreeNode root) {
        if (root == null) { System.out.print("[]"); return; }
        List<String> out = new ArrayList<>();
        Queue<TreeNode> q = new LinkedList<>();
        q.offer(root);
        while (!q.isEmpty()) {
            TreeNode cur = q.poll();
            if (cur != null) {
                out.add(String.valueOf(cur.val));
                q.offer(cur.left);
                q.offer(cur.right);
            } else {
                out.add("null");
            }
        }
        while (!out.isEmpty() && out.get(out.size() - 1).equals("null")) {
            out.remove(out.size() - 1);
        }
        System.out.print("[" + String.join(",", out) + "]");
    }
`;
  }

  mainClass += `
    private static void _printResult(Object res) {
        if (res == null) {
            System.out.print("null");
        } else if (res instanceof int[]) {
            int[] a = (int[]) res;
            System.out.print("[");
            for (int i = 0; i < a.length; i++) { if (i > 0) System.out.print(","); System.out.print(a[i]); }
            System.out.print("]");
        } else if (res instanceof long[]) {
            long[] a = (long[]) res;
            System.out.print("[");
            for (int i = 0; i < a.length; i++) { if (i > 0) System.out.print(","); System.out.print(a[i]); }
            System.out.print("]");
        } else if (res instanceof double[]) {
            double[] a = (double[]) res;
            System.out.print("[");
            for (int i = 0; i < a.length; i++) { if (i > 0) System.out.print(","); System.out.print(a[i]); }
            System.out.print("]");
        } else if (res instanceof char[]) {
            char[] a = (char[]) res;
            System.out.print("[");
            for (int i = 0; i < a.length; i++) { if (i > 0) System.out.print(","); System.out.print("\\"" + a[i] + "\\""); }
            System.out.print("]");
        } else if (res instanceof String[]) {
            String[] a = (String[]) res;
            System.out.print("[");
            for (int i = 0; i < a.length; i++) { if (i > 0) System.out.print(","); System.out.print("\\"" + a[i] + "\\""); }
            System.out.print("]");
        } else if (res instanceof int[][]) {
            int[][] a = (int[][]) res;
            System.out.print("[");
            for (int i = 0; i < a.length; i++) { if (i > 0) System.out.print(","); _printResult(a[i]); }
            System.out.print("]");
        } else if (res instanceof List<?>) {
            List<?> list = (List<?>) res;
            System.out.print("[");
            for (int i = 0; i < list.size(); i++) {
                if (i > 0) System.out.print(",");
                Object item = list.get(i);
                if (item instanceof String) System.out.print("\\"" + item + "\\"");
                else _printResult(item);
            }
            System.out.print("]");
        } else {
            System.out.print(res);
        }
    }

    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder sb = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            if (sb.length() > 0) sb.append("\\n");
            sb.append(line);
        }
        String input = sb.toString();
`;

  params.forEach((p, idx) => {
    const nt = p.type.replace(/\s+/g, "");
    const rawVar = `_raw_${p.name}_${idx}`;
    mainClass += `        String ${rawVar} = _extractParam(input, "${p.name}", ${idx});\n`;
    if (nt.includes("ListNode")) {
      mainClass += `        ListNode ${p.name} = _parseListNode(${rawVar});\n`;
    } else if (nt.includes("TreeNode")) {
      mainClass += `        TreeNode ${p.name} = _parseTreeNode(${rawVar});\n`;
    } else if (nt === "int[][]") {
      mainClass += `        int[][] ${p.name} = _parseInt2D(${rawVar});\n`;
    } else if (nt === "List<List<Integer>>") {
      mainClass += `        List<List<Integer>> ${p.name} = _parseIntList2D(${rawVar});\n`;
    } else if (nt === "int[]") {
      mainClass += `        int[] ${p.name} = _parseIntArr(${rawVar});\n`;
    } else if (nt === "long[]") {
      mainClass += `        long[] ${p.name} = _parseLongArr(${rawVar});\n`;
    } else if (nt === "double[]") {
      mainClass += `        double[] ${p.name} = _parseDoubleArr(${rawVar});\n`;
    } else if (nt === "char[]") {
      mainClass += `        char[] ${p.name} = _parseCharArr(${rawVar});\n`;
    } else if (nt === "String[]") {
      mainClass += `        String[] ${p.name} = _parseStringArr(${rawVar});\n`;
    } else if (nt === "List<Integer>") {
      mainClass += `        List<Integer> ${p.name} = _parseIntList(${rawVar});\n`;
    } else if (nt === "List<String>") {
      mainClass += `        List<String> ${p.name} = _parseStringList(${rawVar});\n`;
    } else if (nt === "String") {
      mainClass += `        String ${p.name} = _unquote(${rawVar});\n`;
    } else if (nt === "boolean") {
      mainClass += `        boolean ${p.name} = ${rawVar}.trim().equals("true") || ${rawVar}.trim().equals("1");\n`;
    } else if (nt === "double" || nt === "float") {
      mainClass += `        double ${p.name} = ${rawVar}.isEmpty() ? 0.0 : Double.parseDouble(${rawVar});\n`;
    } else if (nt === "long") {
      mainClass += `        long ${p.name} = ${rawVar}.isEmpty() ? 0L : Long.parseLong(${rawVar});\n`;
    } else {
      mainClass += `        int ${p.name} = ${rawVar}.isEmpty() ? 0 : Integer.parseInt(${rawVar});\n`;
    }
  });

  const argsList = params.map((p) => p.name).join(", ");
  mainClass += `        Solution sol = new Solution();\n`;
  const retNorm = returnType.replace(/\s+/g, "");

  if (retNorm === "void") {
    mainClass += `        sol.${methodName}(${argsList});\n`;
    if (params.length > 0) {
      if (params[0].type.includes("ListNode")) {
        mainClass += `        _printListNode(${params[0].name});\n`;
      } else if (params[0].type.includes("TreeNode")) {
        mainClass += `        _printTreeNode(${params[0].name});\n`;
      } else {
        mainClass += `        _printResult(${params[0].name});\n`;
      }
    }
  } else if (retNorm.includes("ListNode")) {
    mainClass += `        ListNode res = sol.${methodName}(${argsList});\n`;
    mainClass += `        _printListNode(res);\n`;
  } else if (retNorm.includes("TreeNode")) {
    mainClass += `        TreeNode res = sol.${methodName}(${argsList});\n`;
    mainClass += `        _printTreeNode(res);\n`;
  } else {
    mainClass += `        ${returnType} res = sol.${methodName}(${argsList});\n`;
    mainClass += `        _printResult(res);\n`;
  }
  mainClass += `    }\n}\n`;

  return top + sanitizedCode + "\n" + mainClass;
};

const wrapJs = (code, startCode) => {
  const sig = extractJsSignature(startCode) || extractJsSignature(code);
  if (!sig) return code;

  const { isClass, methodName, params } = sig;
  const usesListNode = /\bListNode\b/.test(startCode) || /\bListNode\b/.test(code);
  const usesTreeNode = /\bTreeNode\b/.test(startCode) || /\bTreeNode\b/.test(code);

  let prefix = "";
  if (usesListNode && !/function\s+ListNode|class\s+ListNode/.test(code)) {
    prefix += `function ListNode(val, next) {
    this.val = (val === undefined ? 0 : val);
    this.next = (next === undefined ? null : next);
}
`;
  }
  if (usesTreeNode && !/function\s+TreeNode|class\s+TreeNode/.test(code)) {
    prefix += `function TreeNode(val, left, right) {
    this.val = (val === undefined ? 0 : val);
    this.left = (left === undefined ? null : left);
    this.right = (right === undefined ? null : right);
}
`;
  }

  let helperJS = `
const fs = require('fs');
const _input = fs.readFileSync(0, 'utf-8').trim();

function _readBracketExpr(s, pos) {
    let depth = 0, inQ = false;
    for (let i = pos; i < s.length; i++) {
        if (s[i] === '"' && (i === 0 || s[i - 1] !== '\\\\')) inQ = !inQ;
        if (!inQ) {
            if (s[i] === '[') depth++;
            else if (s[i] === ']') {
                depth--;
                if (depth === 0) return s.slice(pos, i + 1);
            }
        }
    }
    return '[]';
}

function _extractParam(input, name, idx) {
    let pos = 0;
    while (pos < input.length) {
        const found = input.indexOf(name, pos);
        if (found === -1) break;
        const leftOk = (found === 0 || !/[A-Za-z0-9_$]/.test(input[found - 1]));
        const after = found + name.length;
        const rightOk = (after < input.length && (input[after] === '=' || /\\s/.test(input[after])));
        if (leftOk && rightOk) {
            let eq = after;
            while (eq < input.length && /\\s/.test(input[eq])) eq++;
            if (eq < input.length && input[eq] === '=') {
                let valStart = eq + 1;
                while (valStart < input.length && /\\s/.test(input[valStart])) valStart++;
                if (valStart >= input.length) return '';
                if (input[valStart] === '[') return _readBracketExpr(input, valStart);
                if (input[valStart] === '"') {
                    let j = valStart + 1;
                    while (j < input.length && (input[j] !== '"' || input[j - 1] === '\\\\')) j++;
                    return input.slice(valStart, j + 1);
                }
                let valEnd = valStart;
                while (valEnd < input.length && input[valEnd] !== ',' && input[valEnd] !== '\\n' && input[valEnd] !== '\\r') valEnd++;
                return input.slice(valStart, valEnd).trim();
            }
        }
        pos = found + 1;
    }

    const tokens = [];
    let i = 0;
    while (i < input.length) {
        while (i < input.length && (/[\\s,]/.test(input[i]))) i++;
        if (i >= input.length) break;
        if (input[i] === '[') {
            const expr = _readBracketExpr(input, i);
            tokens.push(expr);
            i += expr.length;
        } else if (input[i] === '"') {
            let j = i + 1;
            while (j < input.length && (input[j] !== '"' || input[j - 1] === '\\\\')) j++;
            if (j < input.length) j++;
            tokens.push(input.slice(i, j));
            i = j;
        } else {
            let j = i;
            while (j < input.length && !/[\\s,]/.test(input[j])) j++;
            tokens.push(input.slice(i, j));
            i = j;
        }
    }
    return (idx >= 0 && idx < tokens.length) ? tokens[idx] : '';
}

function _parseValue(raw, paramName) {
    const t = (raw || '').trim();
    if (!t) return undefined;
    if (t.startsWith('[') || t.startsWith('"') || t === 'true' || t === 'false' || t === 'null') {
        try {
            const parsed = JSON.parse(t);
            if (${usesListNode} && Array.isArray(parsed) && /head|list|l\\d*/i.test(paramName)) {
                const dummy = new ListNode(0);
                let cur = dummy;
                for (const v of parsed) { cur.next = new ListNode(v); cur = cur.next; }
                return dummy.next;
            }
            if (${usesTreeNode} && Array.isArray(parsed) && /root|tree|p|q|subRoot/i.test(paramName)) {
                if (!parsed.length || parsed[0] === null) return null;
                const root = new TreeNode(parsed[0]);
                const queue = [root];
                let i = 1;
                while (queue.length && i < parsed.length) {
                    const cur = queue.shift();
                    if (i < parsed.length && parsed[i] !== null) {
                        cur.left = new TreeNode(parsed[i]);
                        queue.push(cur.left);
                    }
                    i++;
                    if (i < parsed.length && parsed[i] !== null) {
                        cur.right = new TreeNode(parsed[i]);
                        queue.push(cur.right);
                    }
                    i++;
                }
                return root;
            }
            return parsed;
        } catch (e) {}
    }
    if (/^-?\\d+(\\.\\d+)?$/.test(t)) return Number(t);
    return t;
}

function _formatOutput(res) {
    if (${usesListNode} && res && typeof res === 'object' && ('val' in res) && ('next' in res)) {
        const arr = [];
        let cur = res;
        while (cur) { arr.push(cur.val); cur = cur.next; }
        return JSON.stringify(arr);
    }
    if (${usesTreeNode} && res && typeof res === 'object' && ('val' in res) && ('left' in res) && ('right' in res)) {
        const arr = [];
        const queue = [res];
        while (queue.length) {
            const cur = queue.shift();
            if (cur) { arr.push(cur.val); queue.push(cur.left, cur.right); }
            else arr.push(null);
        }
        while (arr.length && arr[arr.length - 1] === null) arr.pop();
        return JSON.stringify(arr);
    }
    if (res === null && (${usesListNode} || ${usesTreeNode})) return '[]';
    if (Array.isArray(res)) return JSON.stringify(res);
    if (typeof res === 'boolean') return res ? 'true' : 'false';
    return String(res);
}
`;

  params.forEach((p, idx) => {
    helperJS += `const ${p} = _parseValue(_extractParam(_input, "${p}", ${idx}), "${p}");\n`;
  });

  if (isClass) {
    helperJS += `const _sol = new Solution();\nconst _res = _sol.${methodName}(${params.join(", ")});\n`;
  } else {
    helperJS += `const _res = ${methodName}(${params.join(", ")});\n`;
  }
  helperJS += `console.log(_res === undefined ? _formatOutput(${params[0] || "undefined"}) : _formatOutput(_res));\n`;

  return prefix + code + "\n" + helperJS;
};

const wrapCode = (code, language, problem) => {
  if (hasMainEntry(code)) return code;

  const lang = (language || "").toLowerCase();
  const startCodeObj = problem?.startCode?.find(
    (s) =>
      s.language.toLowerCase() === lang ||
      (lang === "c++" && s.language.toLowerCase() === "cpp") ||
      (lang === "cpp" && s.language.toLowerCase() === "c++")
  );
  const startCode = startCodeObj ? startCodeObj.initialCode : "";

  if (lang === "c++" || lang === "cpp") return wrapCpp(code, startCode);
  if (lang === "java") return wrapJava(code, startCode);
  if (lang === "javascript" || lang === "js") return wrapJs(code, startCode);
  return code;
};

module.exports = { wrapCode, outputsMatch };
