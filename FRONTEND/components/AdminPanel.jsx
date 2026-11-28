"use client";

import React, { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import axiosClient from "@/utils/axiosClient";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  PlusCircle,
  Trash2,
  List,
  Code2,
  CheckCircle,
  Eye,
  Key,
  ArrowLeft,
  AlertCircle,
  Terminal,
  FileText,
  Sparkles,
  Layers,
  Heading
} from "lucide-react";

// Zod schema (matching the original validation exactly)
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
    "matrix"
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
  const [activeLangTab, setActiveLangTab] = useState(0); // 0: C++, 1: Java, 2: JS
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
    <div className="min-h-screen bg-[#050816] text-[#F8FAFC] py-10 px-4 md:px-8 relative overflow-hidden">
      {/* Decorative Orbs */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-emerald-600/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-15%] w-[600px] h-[600px] rounded-full bg-cyan-600/5 blur-[150px] pointer-events-none" />

      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Navigation & Header Banner */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 p-6 rounded-2xl border border-[rgba(240,244,255,0.06)] bg-slate-900/60 backdrop-blur-md">
          <div className="space-y-1">
            <Link 
              href="/admin" 
              className="inline-flex items-center gap-1 text-xs font-bold text-cyan-400 hover:text-cyan-300 transition-colors mb-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Control Panel
            </Link>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent heading-font flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-emerald-400" /> Deploy New Challenge
            </h1>
            <p className="text-xs text-[rgba(240,244,255,0.45)]">
              Specify requirements, write templates, and config test suites.
            </p>
          </div>
        </header>

        {/* Form Container */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          
          {/* Section 1: Core Specs */}
          <section className="p-6 rounded-3xl border border-[rgba(240,244,255,0.06)] bg-slate-950/60 backdrop-blur-md space-y-6">
            <div className="border-b border-[rgba(240,244,255,0.05)] pb-3">
              <h2 className="text-base font-extrabold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
                <FileText className="w-4.5 h-4.5" /> Core Specifications
              </h2>
              <p className="text-[11px] text-[rgba(240,244,255,0.4)] mt-0.5">Title, complexity levels, topic, and description.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Problem Title */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  Challenge Title
                </label>
                <input
                  {...register("title")}
                  placeholder="e.g. Reverse Linked List II"
                  className="w-full bg-slate-900/60 border border-[rgba(240,244,255,0.06)] rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all text-slate-200 placeholder:text-slate-500"
                />
                {errors.title && (
                  <span className="text-[10px] text-rose-400 flex items-center gap-1 font-bold">
                    <AlertCircle className="w-3 h-3" /> {errors.title.message}
                  </span>
                )}
              </div>

              {/* Difficulty Dropdown */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">
                  Difficulty Tier
                </label>
                <select
                  {...register("difficulty")}
                  className="w-full bg-slate-900/60 border border-[rgba(240,244,255,0.06)] rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-cyan-500/50 transition-all text-slate-200 cursor-pointer"
                >
                  <option value="" className="bg-[#0b0f19]">Select difficulty...</option>
                  <option value="easy" className="bg-[#0b0f19]">Easy</option>
                  <option value="medium" className="bg-[#0b0f19]">Medium</option>
                  <option value="hard" className="bg-[#0b0f19]">Hard</option>
                </select>
                {errors.difficulty && (
                  <span className="text-[10px] text-rose-400 flex items-center gap-1 font-bold">
                    <AlertCircle className="w-3 h-3" /> {errors.difficulty.message}
                  </span>
                )}
              </div>

              {/* Description Markdown Editor Area */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  Problem Description <List className="w-3.5 h-3.5 text-cyan-400" />
                </label>
                <textarea
                  {...register("description")}
                  rows={8}
                  placeholder="Describe constraints, input parameters, and examples. Supports standard markup."
                  className="w-full bg-slate-900/60 border border-[rgba(240,244,255,0.06)] rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all text-slate-200 placeholder:text-slate-500 leading-relaxed font-sans"
                />
                {errors.description && (
                  <span className="text-[10px] text-rose-400 flex items-center gap-1 font-bold">
                    <AlertCircle className="w-3 h-3" /> {errors.description.message}
                  </span>
                )}
              </div>

              {/* Tag/Category Dropdown */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  Algorithm Category <Layers className="w-3.5 h-3.5 text-violet-400" />
                </label>
                <select 
                  {...register("tags")} 
                  className="w-full bg-slate-900/60 border border-[rgba(240,244,255,0.06)] rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-cyan-500/50 transition-all text-slate-200 cursor-pointer"
                >
                  <option value="" className="bg-[#0b0f19]">Select topic tag...</option>
                  <option value="array" className="bg-[#0b0f19]">Array</option>
                  <option value="string" className="bg-[#0b0f19]">String</option>
                  <option value="hashTable" className="bg-[#0b0f19]">Hash Table</option>
                  <option value="linkedList" className="bg-[#0b0f19]">Linked List</option>
                  <option value="stack" className="bg-[#0b0f19]">Stack</option>
                  <option value="queue" className="bg-[#0b0f19]">Queue</option>
                  <option value="heap" className="bg-[#0b0f19]">Heap / Priority Queue</option>
                  <option value="tree" className="bg-[#0b0f19]">Tree</option>
                  <option value="bst" className="bg-[#0b0f19]">Binary Search Tree</option>
                  <option value="graph" className="bg-[#0b0f19]">Graph</option>
                  <option value="recursion" className="bg-[#0b0f19]">Recursion</option>
                  <option value="backtracking" className="bg-[#0b0f19]">Backtracking</option>
                  <option value="sorting" className="bg-[#0b0f19]">Sorting</option>
                  <option value="searching" className="bg-[#0b0f19]">Searching</option>
                  <option value="twoPointers" className="bg-[#0b0f19]">Two Pointers</option>
                  <option value="slidingWindow" className="bg-[#0b0f19]">Sliding Window</option>
                  <option value="dp" className="bg-[#0b0f19]">Dynamic Programming</option>
                  <option value="greedy" className="bg-[#0b0f19]">Greedy</option>
                  <option value="bitManipulation" className="bg-[#0b0f19]">Bit Manipulation</option>
                  <option value="trie" className="bg-[#0b0f19]">Trie</option>
                  <option value="divideAndConquer" className="bg-[#0b0f19]">Divide and Conquer</option>
                  <option value="math" className="bg-[#0b0f19]">Math</option>
                  <option value="matrix" className="bg-[#0b0f19]">Matrix</option>
                </select>
                {errors.tags && (
                  <span className="text-[10px] text-rose-400 flex items-center gap-1 font-bold">
                    <AlertCircle className="w-3 h-3" /> {errors.tags.message}
                  </span>
                )}
              </div>

            </div>
          </section>

          {/* Section 2: Visible Test Cases */}
          <section className="p-6 rounded-3xl border border-[rgba(240,244,255,0.06)] bg-slate-950/60 backdrop-blur-md space-y-6">
            <div className="flex justify-between items-center border-b border-[rgba(240,244,255,0.05)] pb-3">
              <div>
                <h2 className="text-base font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                  <Eye className="w-4.5 h-4.5" /> Visible Test Cases
                </h2>
                <p className="text-[11px] text-[rgba(240,244,255,0.4)] mt-0.5">These examples will be shown in the description tab.</p>
              </div>
              <button
                type="button"
                className="px-3.5 py-1.5 text-xs font-bold rounded-lg border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 transition-all flex items-center gap-1.5 cursor-pointer"
                onClick={() => addVisible({ input: "", output: "", explanation: "" })}
              >
                <PlusCircle className="w-3.5 h-3.5" /> Add Case
              </button>
            </div>

            <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
              {visible.map((field, idx) => (
                <div
                  key={field.id}
                  className="p-5 rounded-2xl border border-[rgba(240,244,255,0.04)] bg-slate-900/20 hover:border-emerald-500/20 transition-all relative space-y-4"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-mono font-bold text-slate-400 bg-white/5 px-2 py-0.5 rounded">Case #{idx + 1}</span>
                    {visible.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeVisible(idx)}
                        className="text-rose-400 hover:text-rose-300 p-1.5 rounded-lg hover:bg-rose-500/10 transition-all cursor-pointer"
                        title="Remove Test Case"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400">Input Data</label>
                      <input
                        {...register(`visibleTestCases.${idx}.input`)}
                        placeholder="e.g. nums = [2,7,11,15], target = 9"
                        className="w-full bg-slate-900/60 border border-[rgba(240,244,255,0.06)] rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:border-emerald-500/50 transition-colors text-slate-200"
                      />
                      {errors.visibleTestCases?.[idx]?.input && (
                        <span className="text-[10px] text-rose-400 font-bold">{errors.visibleTestCases[idx].input.message}</span>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400">Expected Output</label>
                      <input
                        {...register(`visibleTestCases.${idx}.output`)}
                        placeholder="e.g. [0,1]"
                        className="w-full bg-slate-900/60 border border-[rgba(240,244,255,0.06)] rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:border-emerald-500/50 transition-colors text-slate-200"
                      />
                      {errors.visibleTestCases?.[idx]?.output && (
                        <span className="text-[10px] text-rose-400 font-bold">{errors.visibleTestCases[idx].output.message}</span>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400">Explanation</label>
                      <textarea
                        {...register(`visibleTestCases.${idx}.explanation`)}
                        rows={2}
                        placeholder="Why is this the expected output?"
                        className="w-full bg-slate-900/60 border border-[rgba(240,244,255,0.06)] rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:border-emerald-500/50 transition-colors text-slate-200"
                      />
                      {errors.visibleTestCases?.[idx]?.explanation && (
                        <span className="text-[10px] text-rose-400 font-bold">{errors.visibleTestCases[idx].explanation.message}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section 3: Hidden Test Cases */}
          <section className="p-6 rounded-3xl border border-[rgba(240,244,255,0.06)] bg-slate-950/60 backdrop-blur-md space-y-6">
            <div className="flex justify-between items-center border-b border-[rgba(240,244,255,0.05)] pb-3">
              <div>
                <h2 className="text-base font-extrabold uppercase tracking-wider text-rose-400 flex items-center gap-2">
                  <Key className="w-4.5 h-4.5" /> Hidden Test Cases
                </h2>
                <p className="text-[11px] text-[rgba(240,244,255,0.4)] mt-0.5">Used during submissions verification. Not visible to users.</p>
              </div>
              <button
                type="button"
                className="px-3.5 py-1.5 text-xs font-bold rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-all flex items-center gap-1.5 cursor-pointer"
                onClick={() => addHidden({ input: "", output: "" })}
              >
                <PlusCircle className="w-3.5 h-3.5" /> Add Case
              </button>
            </div>

            <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
              {hidden.map((field, idx) => (
                <div
                  key={field.id}
                  className="p-5 rounded-2xl border border-[rgba(240,244,255,0.04)] bg-slate-900/20 hover:border-rose-500/20 transition-all relative space-y-4"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-mono font-bold text-slate-400 bg-white/5 px-2 py-0.5 rounded">Hidden Case #{idx + 1}</span>
                    {hidden.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeHidden(idx)}
                        className="text-rose-400 hover:text-rose-300 p-1.5 rounded-lg hover:bg-rose-500/10 transition-all cursor-pointer"
                        title="Remove Test Case"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400">Input Data</label>
                      <input
                        {...register(`hiddenTestCases.${idx}.input`)}
                        placeholder="Input parameters..."
                        className="w-full bg-slate-900/60 border border-[rgba(240,244,255,0.06)] rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:border-rose-500/50 transition-colors text-slate-200"
                      />
                      {errors.hiddenTestCases?.[idx]?.input && (
                        <span className="text-[10px] text-rose-400 font-bold">{errors.hiddenTestCases[idx].input.message}</span>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400">Expected Output</label>
                      <input
                        {...register(`hiddenTestCases.${idx}.output`)}
                        placeholder="Expected return value..."
                        className="w-full bg-slate-900/60 border border-[rgba(240,244,255,0.06)] rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:border-rose-500/50 transition-colors text-slate-200"
                      />
                      {errors.hiddenTestCases?.[idx]?.output && (
                        <span className="text-[10px] text-rose-400 font-bold">{errors.hiddenTestCases[idx].output.message}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section 4: Editor Templates */}
          <section className="p-6 rounded-3xl border border-[rgba(240,244,255,0.06)] bg-slate-950/60 backdrop-blur-md space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[rgba(240,244,255,0.05)] pb-3">
              <div>
                <h2 className="text-base font-extrabold uppercase tracking-wider text-violet-400 flex items-center gap-2">
                  <Code2 className="w-4.5 h-4.5" /> Compiler Code Templates
                </h2>
                <p className="text-[11px] text-[rgba(240,244,255,0.4)] mt-0.5">Starter templates and reference validations for compilers.</p>
              </div>

              {/* Language Selection Tabs */}
              <div className="flex border border-white/5 rounded-xl bg-slate-900/60 overflow-hidden p-1 gap-1">
                {languages.map((lang, idx) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setActiveLangTab(idx)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      activeLangTab === idx
                        ? "bg-violet-600/20 text-violet-400 border border-violet-500/30"
                        : "text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent"
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Panels (Only renders input matching active tab) */}
            <div className="space-y-6">
              {[0, 1, 2].map((idx) => {
                const language = languages[idx];
                const isCurrent = activeLangTab === idx;
                
                if (!isCurrent) return null;

                return (
                  <div key={idx} className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fadeIn">
                    
                    {/* Starter Code Template */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                          <Terminal className="w-3.5 h-3.5 text-cyan-400" /> Starter Code ({language})
                        </label>
                        <span className="text-[10px] text-[rgba(240,244,255,0.35)] font-semibold">User sees this at start</span>
                      </div>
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
                        className="w-full bg-[#030611] border border-[rgba(240,244,255,0.06)] rounded-xl px-4 py-3 text-xs font-mono focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 transition-all text-[#10B981] placeholder:text-slate-600 leading-relaxed"
                      />
                      {errors.startCode?.[idx]?.initialCode && (
                        <span className="text-[10px] text-rose-400 font-bold">{errors.startCode[idx].initialCode.message}</span>
                      )}
                    </div>

                    {/* Reference Solution */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> Reference Solution ({language})
                        </label>
                        <span className="text-[10px] text-[rgba(240,244,255,0.35)] font-semibold">Complete working method</span>
                      </div>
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
                        className="w-full bg-[#030611] border border-[rgba(240,244,255,0.06)] rounded-xl px-4 py-3 text-xs font-mono focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 transition-all text-[#06B6D4] placeholder:text-slate-600 leading-relaxed"
                      />
                      {errors.referenceSolution?.[idx]?.completeCode && (
                        <span className="text-[10px] text-rose-400 font-bold">{errors.referenceSolution[idx].completeCode.message}</span>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>
          </section>

          {/* Form Action Submit Button */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-[#04060F] text-sm font-extrabold flex justify-center items-center gap-2 cursor-pointer shadow-[0_0_30px_rgba(16,185,129,0.25)] hover:shadow-[0_0_40px_rgba(16,185,129,0.4)] transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Registering Database Object...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" /> Deploy Coding Challenge
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
