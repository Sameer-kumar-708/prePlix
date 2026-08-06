const axios = require("axios");

const getLanguageById = (lang)=>{
    const language = {
        "c++": 54,
        "cpp": 54,
        "java": 62,
        "javascript": 63,
        "js": 63,
        "python": 71,
        "py": 71
    };
    return language[lang.toLowerCase()] || 63; // Fallback to Javascript (Node.js) if not found
}

const getApiUrl = () => {
  return process.env.JUDGE0_API_URL || "http://localhost:2358";
};

const encodeBase64 = (str) => {
  if (str === null || str === undefined) return "";
  return Buffer.from(String(str)).toString("base64");
};

const decodeBase64 = (b64Str) => {
  if (!b64Str) return "";
  return Buffer.from(b64Str, "base64").toString("utf-8");
};

const submitBatch = async (submissions) => {
  const encodedSubmissions = submissions.map((sub) => ({
    ...sub,
    source_code: encodeBase64(sub.source_code),
    stdin: encodeBase64(sub.stdin),
    expected_output: encodeBase64(sub.expected_output),
  }));

  const isRapidApi = !!process.env.JUDGE0_API_KEY;
  const options = {
    method: "POST",
    url: `${getApiUrl()}/submissions/batch`,
    params: { base64_encoded: "true" },
    headers: {
      "Content-Type": "application/json",
      ...(isRapidApi && {
        "X-RapidAPI-Key": process.env.JUDGE0_API_KEY,
        "X-RapidAPI-Host": "judge0-ce.p.rapidapi.com",
      }),
    },
    data: { submissions: encodedSubmissions },
  };

  try {
    const response = await axios.request(options);
    return response.data;
  } catch (error) {
    console.error("Error submitting batch to Judge0:", error.message || (error.response && error.response.data) || error);
    throw new Error("Failed to submit code execution request to local Judge0 service");
  }
};

const wating = (timer) => {
  return new Promise((resolve) => setTimeout(resolve, timer));
};

const submitToken = async (resultToken) => {
  if (!resultToken || resultToken.length === 0) {
    return [];
  }

  const isRapidApi = !!process.env.JUDGE0_API_KEY;
  const options = {
    method: "GET",
    url: `${getApiUrl()}/submissions/batch`,
    params: { tokens: resultToken.join(","), base64_encoded: "true", fields: "*" },
    headers: {
      ...(isRapidApi && {
        "X-RapidAPI-Key": process.env.JUDGE0_API_KEY,
        "X-RapidAPI-Host": "judge0-ce.p.rapidapi.com",
      }),
    },
  };

  async function fetchData() {
    try {
      const response = await axios.request(options);
      return response.data;
    } catch (error) {
      console.error("Error fetching submission status from Judge0:", error.message || (error.response && error.response.data) || error);
      return null;
    }
  }

  while (true) {
    const result = await fetchData();

    if (result && result.submissions) {
      const IsResultObtain = result.submissions.every((r) => r.status_id > 2);
      if (IsResultObtain) {
        // Decode all base64 fields before returning to controller
        return result.submissions.map((r) => ({
          ...r,
          stdout: decodeBase64(r.stdout),
          stderr: decodeBase64(r.stderr),
          compile_output: decodeBase64(r.compile_output),
          message: decodeBase64(r.message),
        }));
      }
    }

    // Wait 1 second before polling again
    await wating(1000);
  }
};

module.exports = { getLanguageById, submitBatch, submitToken };

