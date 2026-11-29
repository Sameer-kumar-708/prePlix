"use client";

import React, { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import axiosClient from "@/utils/axiosClient";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import {
  PlusCircle,
  Trash2,
  List,
  Code2,
  CheckCircle2,
  Eye,
  Key,
  ArrowLeft,
  AlertCircle,
  Terminal,
  FileText,
  Layers,
  Loader2,
} from "lucide-react";

const problemSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  difficulty: z.enum(["easy", "medium", "hard"]),
  tags: z.enum([
    "array",
    "string",
    "hashTable",
    "linkedList",
    "stack",
    "queue",
    "heap",
    "tree",
    "bst",
    "graph",
    "recursion",
    "backtracking",
    "sorting",
    "searching",
    "twoPointers",
    "slidingWindow",
    "dp",
    "greedy",
    "bitManipulation",
    "trie",
    "divideAndConquer",
    "math",
    "matrix",
  ]),
  visibleTestCases: z
    .array(
      z.object({
        input: z.string().min(1, "Input is required"),
        output: z.string().min(1, "Output is required"),
        explanation: z.string().min(1, "Explanation is required"),
      })
    )
    .min(1, "At least one visible test case required"),
  hiddenTestCases: z
    .array(
      z.object({
        input: z.string().min(1, "Input is required"),
        output: z.string().min(1, "Output is required"),
      })
    )
    .min(1, "At least one hidden test case required"),
  startCode: z
    .array(
      z.object({
        language: z.enum(["C++", "Java", "JavaScript"]),
        initialCode: z.string().min(1, "Initial code is required"),
      })
    )
    .length(3),
  referenceSolution: z
    .array(
      z.object({
        language: z.enum(["C++", "Java", "JavaScript"]),
        completeCode: z.string().min(1, "Complete code is required"),
      })
    )
    .length(3),
});

export default function AdminPanel() {
  const router = useRouter();
  const [activeLangTab, setActiveLangTab] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(problemSchema),
    defaultValues: {
      visibleTestCases: [{ input: "", output: "", explanation: "" }],
      hiddenTestCases: [{ input: "", output: "" }],
      startCode: [
        { language: "C++", initialCode: "" },
        { language: "Java", initialCode: "" },
        { language: "JavaScript", initialCode: "" },
      ],
      referenceSolution: [
        { language: "C++", completeCode: "" },
        { language: "Java", completeCode: "" },
        { language: "JavaScript", completeCode: "" },
      ],
    },
  });

  const {
    fields: visible,
    append: addVisible,
    remove: removeVisible,
  } = useFieldArray({ control, name: "visibleTestCases" });
  const {
    fields: hidden,
    append: addHidden,
    remove: removeHidden,
  } = useFieldArray({ control, name: "hiddenTestCases" });

  const onSubmit = async (data) => {
    try {
      setIsSubmitting(true);
      const res = await axiosClient.post("/problem/create", data);
      alert(res.data.message || "Problem created successfully!");
      router.push("/admin");
    } catch (err) {
      console.warn("Failed to create problem:", err?.message || err);
      alert(err.response?.data?.error || err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const languages = ["C++", "Java", "JavaScript"];

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--bg-base)", color: "var(--text-primary)" }}
    >
      <Navbar />

      <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Header */}
        <header className="tuf-card p-6 space-y-2">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
            style={{ color: "var(--accent-text)" }}
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Control Panel
          </Link>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
            Create New Problem
          </h1>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Define problem statement, test cases, starter templates, and reference solutions.
          </p>
        </header>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Core Specs */}
          <section className="tuf-card p-6 space-y-5">
            <div className="border-b pb-3" style={{ borderColor: "var(--border)" }}>
              <h2
                className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2"
                style={{ color: "var(--accent-text)" }}
              >
                <FileText className="w-4 h-4" /> Core Specifications
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-semibold block" style={{ color: "var(--text-primary)" }}>
                  Problem Title
                </label>
                <input
                  {...register("title")}
                  placeholder="e.g. Reverse Linked List II"
                  className="w-full px-3.5 py-2.5 text-xs tuf-input"
                />
                {errors.title && (
                  <span className="text-[11px] flex items-center gap-1 font-medium" style={{ color: "var(--danger)" }}>
                    <AlertCircle className="w-3 h-3" /> {errors.title.message}
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold block" style={{ color: "var(--text-primary)" }}>
                  Difficulty
                </label>
                <select {...register("difficulty")} className="w-full px-3.5 py-2.5 text-xs tuf-input cursor-pointer">
                  <option value="">Select difficulty...</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
                {errors.difficulty && (
                  <span className="text-[11px] flex items-center gap-1 font-medium" style={{ color: "var(--danger)" }}>
                    <AlertCircle className="w-3 h-3" /> {errors.difficulty.message}
                  </span>
                )}
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label
                  className="text-xs font-semibold flex items-center gap-1.5"
                  style={{ color: "var(--text-primary)" }}
                >
                  <List className="w-3.5 h-3.5" style={{ color: "var(--accent-text)" }} />
                  Problem Description
                </label>
                <textarea
                  {...register("description")}
                  rows={8}
                  placeholder="Describe problem requirements, constraints, and examples..."
                  className="w-full px-3.5 py-2.5 text-xs leading-relaxed tuf-input"
                />
                {errors.description && (
                  <span className="text-[11px] flex items-center gap-1 font-medium" style={{ color: "var(--danger)" }}>
                    <AlertCircle className="w-3 h-3" /> {errors.description.message}
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  className="text-xs font-semibold flex items-center gap-1.5"
                  style={{ color: "var(--text-primary)" }}
                >
                  <Layers className="w-3.5 h-3.5" style={{ color: "var(--accent-text)" }} />
                  Topic Tag
                </label>
                <select {...register("tags")} className="w-full px-3.5 py-2.5 text-xs tuf-input cursor-pointer">
                  <option value="">Select topic tag...</option>
                  <option value="array">Array</option>
                  <option value="string">String</option>
                  <option value="hashTable">Hash Table</option>
                  <option value="linkedList">Linked List</option>
                  <option value="stack">Stack</option>
                  <option value="queue">Queue</option>
                  <option value="heap">Heap / Priority Queue</option>
                  <option value="tree">Tree</option>
                  <option value="bst">Binary Search Tree</option>
                  <option value="graph">Graph</option>
                  <option value="recursion">Recursion</option>
                  <option value="backtracking">Backtracking</option>
                  <option value="sorting">Sorting</option>
                  <option value="searching">Searching</option>
                  <option value="twoPointers">Two Pointers</option>
                  <option value="slidingWindow">Sliding Window</option>
                  <option value="dp">Dynamic Programming</option>
                  <option value="greedy">Greedy</option>
                  <option value="bitManipulation">Bit Manipulation</option>
                  <option value="trie">Trie</option>
                  <option value="divideAndConquer">Divide and Conquer</option>
                  <option value="math">Math</option>
                  <option value="matrix">Matrix</option>
                </select>
                {errors.tags && (
                  <span className="text-[11px] flex items-center gap-1 font-medium" style={{ color: "var(--danger)" }}>
                    <AlertCircle className="w-3 h-3" /> {errors.tags.message}
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* Visible Test Cases */}
          <section className="tuf-card p-6 space-y-5">
            <div className="flex justify-between items-center border-b pb-3" style={{ borderColor: "var(--border)" }}>
              <div>
                <h2
                  className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2"
                  style={{ color: "var(--success)" }}
                >
                  <Eye className="w-4 h-4" /> Visible Test Cases
                </h2>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                  Shown to users in the Description and Test Cases panel.
                </p>
              </div>
              <button
                type="button"
                className="px-3 py-1.5 text-xs btn-ghost flex items-center gap-1.5 cursor-pointer"
                onClick={() => addVisible({ input: "", output: "", explanation: "" })}
              >
                <PlusCircle className="w-3.5 h-3.5" style={{ color: "var(--success)" }} /> Add Case
              </button>
            </div>

            <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
              {visible.map((field, idx) => (
                <div
                  key={field.id}
                  className="p-4 rounded-xl border space-y-3"
                  style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-mono font-semibold" style={{ color: "var(--text-secondary)" }}>
                      Case #{idx + 1}
                    </span>
                    {visible.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeVisible(idx)}
                        className="p-1 rounded cursor-pointer"
                        style={{ color: "var(--danger)" }}
                        title="Remove case"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <div>
                      <label className="text-[11px] font-medium block mb-1" style={{ color: "var(--text-muted)" }}>
                        Input
                      </label>
                      <input
                        {...register(`visibleTestCases.${idx}.input`)}
                        placeholder="e.g. nums = [2,7,11,15], target = 9"
                        className="w-full px-3 py-2 text-xs font-mono tuf-input"
                      />
                      {errors.visibleTestCases?.[idx]?.input && (
                        <span className="text-[11px] font-medium" style={{ color: "var(--danger)" }}>
                          {errors.visibleTestCases[idx].input.message}
                        </span>
                      )}
                    </div>

                    <div>
                      <label className="text-[11px] font-medium block mb-1" style={{ color: "var(--text-muted)" }}>
                        Expected Output
                      </label>
                      <input
                        {...register(`visibleTestCases.${idx}.output`)}
                        placeholder="e.g. [0,1]"
                        className="w-full px-3 py-2 text-xs font-mono tuf-input"
                      />
                      {errors.visibleTestCases?.[idx]?.output && (
                        <span className="text-[11px] font-medium" style={{ color: "var(--danger)" }}>
                          {errors.visibleTestCases[idx].output.message}
                        </span>
                      )}
                    </div>

                    <div>
                      <label className="text-[11px] font-medium block mb-1" style={{ color: "var(--text-muted)" }}>
                        Explanation
                      </label>
                      <textarea
                        {...register(`visibleTestCases.${idx}.explanation`)}
                        rows={2}
                        placeholder="Brief explanation of the output"
                        className="w-full px-3 py-2 text-xs tuf-input"
                      />
                      {errors.visibleTestCases?.[idx]?.explanation && (
                        <span className="text-[11px] font-medium" style={{ color: "var(--danger)" }}>
                          {errors.visibleTestCases[idx].explanation.message}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Hidden Test Cases */}
          <section className="tuf-card p-6 space-y-5">
            <div className="flex justify-between items-center border-b pb-3" style={{ borderColor: "var(--border)" }}>
              <div>
                <h2
                  className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2"
                  style={{ color: "var(--warning)" }}
                >
                  <Key className="w-4 h-4" /> Hidden Test Cases
                </h2>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                  Evaluated during final submission. Hidden from users.
                </p>
              </div>
              <button
                type="button"
                className="px-3 py-1.5 text-xs btn-ghost flex items-center gap-1.5 cursor-pointer"
                onClick={() => addHidden({ input: "", output: "" })}
              >
                <PlusCircle className="w-3.5 h-3.5" style={{ color: "var(--warning)" }} /> Add Case
              </button>
            </div>

            <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
              {hidden.map((field, idx) => (
                <div
                  key={field.id}
                  className="p-4 rounded-xl border space-y-3"
                  style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-mono font-semibold" style={{ color: "var(--text-secondary)" }}>
                      Hidden Case #{idx + 1}
                    </span>
                    {hidden.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeHidden(idx)}
                        className="p-1 rounded cursor-pointer"
                        style={{ color: "var(--danger)" }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-medium block mb-1" style={{ color: "var(--text-muted)" }}>
                        Input
                      </label>
                      <input
                        {...register(`hiddenTestCases.${idx}.input`)}
                        placeholder="Input parameters..."
                        className="w-full px-3 py-2 text-xs font-mono tuf-input"
                      />
                      {errors.hiddenTestCases?.[idx]?.input && (
                        <span className="text-[11px] font-medium" style={{ color: "var(--danger)" }}>
                          {errors.hiddenTestCases[idx].input.message}
                        </span>
                      )}
                    </div>
                    <div>
                      <label className="text-[11px] font-medium block mb-1" style={{ color: "var(--text-muted)" }}>
                        Expected Output
                      </label>
                      <input
                        {...register(`hiddenTestCases.${idx}.output`)}
                        placeholder="Expected output..."
                        className="w-full px-3 py-2 text-xs font-mono tuf-input"
                      />
                      {errors.hiddenTestCases?.[idx]?.output && (
                        <span className="text-[11px] font-medium" style={{ color: "var(--danger)" }}>
                          {errors.hiddenTestCases[idx].output.message}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Code Templates */}
          <section className="tuf-card p-6 space-y-5">
            <div
              className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-3"
              style={{ borderColor: "var(--border)" }}
            >
              <div>
                <h2
                  className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2"
                  style={{ color: "var(--accent-text)" }}
                >
                  <Code2 className="w-4 h-4" /> Compiler Code Templates
                </h2>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                  Starter code and reference solutions for each language.
                </p>
              </div>

              <div
                className="flex border rounded-lg p-1 gap-1"
                style={{ backgroundColor: "var(--bg-inset)", borderColor: "var(--border)" }}
              >
                {languages.map((lang, idx) => {
                  const active = activeLangTab === idx;
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setActiveLangTab(idx)}
                      className="px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer"
                      style={{
                        backgroundColor: active ? "var(--accent-soft)" : "transparent",
                        color: active ? "var(--accent-text)" : "var(--text-secondary)",
                      }}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              {[0, 1, 2].map((idx) => {
                const language = languages[idx];
                if (activeLangTab !== idx) return null;

                return (
                  <div key={idx} className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label
                        className="text-xs font-semibold flex items-center gap-1.5"
                        style={{ color: "var(--text-primary)" }}
                      >
                        <Terminal className="w-3.5 h-3.5" style={{ color: "var(--accent-text)" }} />
                        Starter Code ({language})
                      </label>
                      <textarea
                        {...register(`startCode.${idx}.initialCode`)}
                        rows={10}
                        placeholder={
                          language === "C++"
                            ? "class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        \n    }\n};"
                            : language === "Java"
                            ? "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        \n    }\n}"
                            : "function twoSum(nums, target) {\n    \n}"
                        }
                        className="w-full px-3.5 py-3 text-xs font-mono leading-relaxed tuf-input"
                      />
                      {errors.startCode?.[idx]?.initialCode && (
                        <span className="text-[11px] font-medium" style={{ color: "var(--danger)" }}>
                          {errors.startCode[idx].initialCode.message}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        className="text-xs font-semibold flex items-center gap-1.5"
                        style={{ color: "var(--text-primary)" }}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" style={{ color: "var(--success)" }} />
                        Reference Solution ({language})
                      </label>
                      <textarea
                        {...register(`referenceSolution.${idx}.completeCode`)}
                        rows={10}
                        placeholder={
                          language === "C++"
                            ? "class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // reference code...\n    }\n};"
                            : language === "Java"
                            ? "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // reference code...\n    }\n}"
                            : "function twoSum(nums, target) {\n    // reference code...\n}"
                        }
                        className="w-full px-3.5 py-3 text-xs font-mono leading-relaxed tuf-input"
                      />
                      {errors.referenceSolution?.[idx]?.completeCode && (
                        <span className="text-[11px] font-medium" style={{ color: "var(--danger)" }}>
                          {errors.referenceSolution[idx].completeCode.message}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 text-sm btn-primary flex justify-center items-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving Problem...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" /> Deploy Coding Challenge
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
