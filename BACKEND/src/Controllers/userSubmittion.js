const Problem = require("../models/problem");
const submission = require("../models/submission");
const {
  getLanguageById,
  submitBatch,
  submitToken,
} = require("../utils/languageId");
const { wrapCode, outputsMatch } = require("../utils/codeWrapper");

const applyNormalizedOutputCheck = (testResult, testCases) => {
  return testResult.map((test, idx) => {
    const expected = testCases[idx]?.output;
    if (test.status_id === 4 && outputsMatch(test.stdout, expected)) {
      return {
        ...test,
        status_id: 3,
        status: { id: 3, description: "Accepted" },
      };
    }
    return test;
  });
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
    if (!problemResult) {
      return res.status(404).json({ error: "Problem not found" });
    }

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
    const rawTestResult = await submitToken(resultToken);
    const testResult = applyNormalizedOutputCheck(
      rawTestResult,
      problemResult.hiddenTestCases
    );

    let memory = 0;
    let runtime = 0;
    let status = "accepted";
    let testCasesPassed = 0;
    let errorMessage = null;

    for (let i = 0; i < testResult.length; i++) {
      const test = testResult[i];
      if (test.status_id == 3) {
        testCasesPassed++;
        runtime += parseFloat(test.time) || 0;
        memory = Math.max(memory, test.memory || 0);
      } else if (test.status_id == 4) {
        if (status === "accepted") status = "wrong";
        if (!errorMessage) {
          const expected = problemResult.hiddenTestCases[i]?.output ?? "";
          errorMessage = `Wrong Answer on test case ${i + 1}: expected ${expected.trim()}, got ${(test.stdout || "").trim()}`;
        }
      } else {
        status = "error";
        if (!errorMessage) {
          errorMessage =
            test.compile_output ||
            test.stderr ||
            test.message ||
            test.status?.description ||
            "Execution Error";
        }
      }
    }

    submittedResult.status = status;
    submittedResult.testCasesPassed = testCasesPassed;
    submittedResult.errorMessage = errorMessage;
    submittedResult.runtime = runtime;
    submittedResult.memory = memory;

    await submittedResult.save();

    if (status === "accepted" && !req.user.problemSolved.includes(problemId)) {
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
  try {
    const userId = req.user._id;
    const problemId = req.params.id;
    let { code, language } = req.body;

    if (!userId || !code || !problemId || !language) {
      return res.status(400).send("Some field missing");
    }

    const problem = await Problem.findById(problemId);
    if (!problem) {
      return res.status(404).send("Problem not found");
    }

    if (language === "cpp") language = "c++";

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
    const rawTestResult = await submitToken(resultToken);
    const testResult = applyNormalizedOutputCheck(
      rawTestResult,
      problem.visibleTestCases
    );

    let runtime = 0;
    let memory = 0;
    let status = true;

    for (const test of testResult) {
      if (test.status_id == 3) {
        runtime += parseFloat(test.time) || 0;
        memory = Math.max(memory, test.memory || 0);
      } else {
        status = false;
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
