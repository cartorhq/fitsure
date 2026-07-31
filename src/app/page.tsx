"use client";

import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import { mockCandidates } from "@/data/mockCandidates";
import { getDecisionSummary } from "@/lib/decision";
import { GarmentCategory, TryOnResult } from "@/lib/youcam/types";
import { Candidate, PurchaseBrief } from "@/types/fitsure";

const initialBrief: PurchaseBrief = {
  occasion: "Job interview",
  formality: "Business formal",
  budget: "$120–$180",
  style: "Polished minimal",
  wardrobe: "Black trousers, brown loafers",
  frequency: "Weekly",
  priority: "Occasion fit",
};

const briefFields: Array<{ key: Exclude<keyof PurchaseBrief, "priority">; label: string; id: string; name: string }> = [
  { key: "occasion", label: "Purchase purpose", id: "purchase-brief-purpose", name: "purchasePurpose" },
  { key: "formality", label: "Formality", id: "purchase-brief-formality", name: "purchaseFormality" },
  { key: "budget", label: "Budget range", id: "purchase-brief-budget", name: "purchaseBudget" },
  { key: "style", label: "Style direction", id: "purchase-brief-style", name: "purchaseStyle" },
  { key: "wardrobe", label: "Wardrobe items", id: "purchase-brief-wardrobe", name: "purchaseWardrobe" },
  { key: "frequency", label: "Expected use", id: "purchase-brief-frequency", name: "purchaseFrequency" },
];

const POLL_INTERVAL_MS = 3000;
type ApiError = { code: string; message: string };

export default function Home() {
  const [brief, setBrief] = useState<PurchaseBrief>(initialBrief);
  const [selected, setSelected] = useState<Candidate[]>(mockCandidates.slice(0, 2));
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [garmentFile, setGarmentFile] = useState<File | null>(null);
  const [sourcePreview, setSourcePreview] = useState<string | null>(null);
  const [garmentPreview, setGarmentPreview] = useState<string | null>(null);
  const [category, setCategory] = useState<GarmentCategory>("upper_body");
  const [stage, setStage] = useState<"brief" | "processing" | "results">("brief");
  const [task, setTask] = useState<{ id: string; startedAt: number } | null>(null);
  const [result, setResult] = useState<TryOnResult | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const timer = useRef<number | null>(null);
  const activeRun = useRef(0);
  const submissionPending = useRef(false);
  const summary = useMemo(() => getDecisionSummary(selected, brief), [brief, selected]);
  const activeCandidate = selected[0];

  useEffect(() => () => {
    activeRun.current += 1;
    submissionPending.current = false;
    if (timer.current) window.clearTimeout(timer.current);
  }, []);
  useEffect(() => () => { if (sourcePreview) URL.revokeObjectURL(sourcePreview); }, [sourcePreview]);
  useEffect(() => () => { if (garmentPreview) URL.revokeObjectURL(garmentPreview); }, [garmentPreview]);

  function updateBrief(key: keyof PurchaseBrief, value: string) {
    setBrief((current) => ({ ...current, [key]: value }));
  }

  function clearPollingTimer() {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
  }

  function cancelActiveRun() {
    activeRun.current += 1;
    submissionPending.current = false;
    clearPollingTimer();
  }

  function recoverToBrief(nextError: ApiError) {
    cancelActiveRun();
    setTask(null);
    setError(nextError);
    setStage("brief");
  }

  function toggleCandidate(candidate: Candidate) {
    setSelected((items) => items.some((item) => item.id === candidate.id)
      ? items.filter((item) => item.id !== candidate.id)
      : items.length < 3 ? [...items, candidate] : items);
  }

  function selectFile(event: ChangeEvent<HTMLInputElement>, kind: "source" | "garment") {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 10 * 1024 * 1024) {
      setError({ code: "invalid_image", message: "Use a JPG or PNG image smaller than 10 MB." });
      return;
    }
    const preview = URL.createObjectURL(file);
    if (kind === "source") { setSourceFile(file); setSourcePreview(preview); }
    else { setGarmentFile(file); setGarmentPreview(preview); }
    setError(null);
  }

  function removeFile(kind: "source" | "garment") {
    if (kind === "source") { setSourceFile(null); setSourcePreview(null); }
    else { setGarmentFile(null); setGarmentPreview(null); }
    setError(null);
  }

  async function startTryOn() {
    if (submissionPending.current || stage !== "brief") return;
    if (Object.values(brief).some((value) => !value.trim())) {
      setError({ code: "invalid_brief", message: "Complete every purchase-brief field before starting virtual try-on." });
      return;
    }
    if (!sourceFile || !garmentFile) {
      setError({ code: "invalid_image", message: "Add both a user photo and a garment image before starting virtual try-on." });
      return;
    }
    if (selected.length < 2) {
      setError({ code: "invalid_garment", message: "Choose at least two candidates for the decision board." });
      return;
    }
    const runId = activeRun.current + 1;
    activeRun.current = runId;
    submissionPending.current = true;
    clearPollingTimer();
    setError(null); setResult(null); setTask(null); setStage("processing");
    const form = new FormData();
    form.append("sourceImage", sourceFile);
    form.append("garmentImage", garmentFile);
    form.append("garmentCategory", category);
    try {
      const response = await fetch("/api/try-on", { method: "POST", body: form });
      const body = await response.json();
      if (!response.ok) throw body.error ?? { code: "server_error", message: "Could not start virtual try-on." };
      const nextTask = { id: body.taskId as string, startedAt: body.startedAt as number };
      if (runId !== activeRun.current) return;
      setTask(nextTask); void poll(nextTask, runId);
    } catch (nextError) {
      if (runId === activeRun.current) recoverToBrief(normalizeError(nextError));
    } finally {
      if (runId === activeRun.current) submissionPending.current = false;
    }
  }

  async function poll(currentTask: { id: string; startedAt: number }, runId: number) {
    if (runId !== activeRun.current) return;
    try {
      const response = await fetch(`/api/try-on/${encodeURIComponent(currentTask.id)}?startedAt=${currentTask.startedAt}`, { cache: "no-store" });
      const body = await response.json() as TryOnResult;
      if (runId !== activeRun.current) return;
      if (!response.ok || body.status === "failed" || body.status === "timeout") {
        recoverToBrief(body.error ?? { code: "server_error", message: "Virtual try-on failed." }); return;
      }
      if (body.status === "success") { clearPollingTimer(); setResult(body); setStage("results"); return; }
      clearPollingTimer();
      timer.current = window.setTimeout(() => { void poll(currentTask, runId); }, POLL_INTERVAL_MS);
    } catch (nextError) {
      if (runId === activeRun.current) recoverToBrief(normalizeError(nextError));
    }
  }

  function restartDecision() {
    cancelActiveRun();
    setTask(null);
    setResult(null);
    setError(null);
    setStage("brief");
  }

  if (stage === "processing") return <Processing task={task} />;
  if (stage === "results") return <Results brief={brief} selected={selected} summary={summary} result={result} activeCandidateId={activeCandidate?.id} restart={restartDecision} />;

  return <main className="min-h-screen bg-[#f8f7f3] text-[#19231f]">
    <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-7"><div className="font-semibold">FitSure <span className="font-normal text-[#68766d]">by Cartor Labs</span></div><span className="hidden text-sm text-[#68766d] sm:block">See the outfit. Understand the decision.</span></header>
    <section className="mx-auto grid max-w-6xl gap-10 px-6 pb-16 pt-10 lg:grid-cols-[.8fr_1.2fr]">
      <div><p className="text-xs font-semibold tracking-[.2em] text-[#68766d]">EVIDENCE-BASED FASHION PURCHASE COPILOT</p><h1 className="mt-5 text-5xl font-semibold leading-[1.05] tracking-tight">Worth buying—<br/><em className="font-serif font-normal">for your purpose.</em></h1><p className="mt-6 max-w-md text-lg leading-8 text-[#526057]">Compare clothing candidates in one real purchase context. FitSure explains the trade-offs before you decide.</p><div className="mt-10 rounded-[1.5rem] border border-[#e2e7df] bg-white p-6"><p className="text-sm font-semibold">Sprint 2: one real try-on at a time</p><p className="mt-2 text-sm leading-6 text-[#68766d]">FitSure sends only one chosen garment to YouCam; the other candidates remain local decision evidence.</p></div></div>
      <section className="rounded-[2rem] bg-white p-6 shadow-sm sm:p-9"><div className="mb-7 flex items-center justify-between"><div><p className="text-xs font-semibold tracking-[.18em] text-[#68766d]">01 • PURCHASE BRIEF</p><h2 className="mt-2 text-2xl font-semibold">Tell us what you&apos;re deciding.</h2></div><span className="rounded-full bg-[#e5eee8] px-3 py-1 text-xs font-semibold text-[#1f4f3c]">One real VTO</span></div>
        <div className="grid gap-4 sm:grid-cols-2">{briefFields.map(({ key, ...field }) => <Field key={key} {...field} value={brief[key]} onChange={(value) => updateBrief(key, value)} />)}</div>
        <label htmlFor="purchase-brief-priority" className="mt-5 block text-sm font-medium">Top priority<select id="purchase-brief-priority" name="purchasePriority" aria-label="Purchase priority" value={brief.priority} onChange={(event) => updateBrief("priority", event.target.value)} className="mt-2 w-full rounded-xl border border-[#dce3da] bg-white px-3 py-3 text-sm"><option>Occasion fit</option><option>Versatility</option><option>Budget</option><option>Wardrobe compatibility</option></select></label>
        <div className="mt-6 grid gap-4 sm:grid-cols-2"><UploadCard title="User photo" description="JPG/PNG, single person, clear shoulders" preview={sourcePreview} inputLabel="Upload user photo" onChange={(event) => selectFile(event, "source")} onRemove={() => removeFile("source")} /><UploadCard title="Garment image" description="JPG/PNG, front-facing single garment" preview={garmentPreview} inputLabel="Upload garment image" onChange={(event) => selectFile(event, "garment")} onRemove={() => removeFile("garment")} /></div>
        <label htmlFor="garment-category" className="mt-5 block text-sm font-medium">Garment category<select id="garment-category" name="garmentCategory" aria-label="Garment category" value={category} onChange={(event) => setCategory(event.target.value as GarmentCategory)} className="mt-2 w-full rounded-xl border border-[#dce3da] bg-white px-3 py-3 text-sm"><option value="upper_body">Upper body</option><option value="lower_body">Lower body</option><option value="full_body">Full body</option></select></label>
        <div className="mt-6 rounded-xl border border-[#dce3da] p-4 text-sm"><span className="font-semibold">Decision candidates ({selected.length}/3)</span><p className="mt-1 text-xs text-[#68766d]">The first selected candidate receives the real try-on.</p><div className="mt-3 space-y-2">{mockCandidates.map((candidate) => <label key={candidate.id} className="flex items-center justify-between text-xs"><span>{candidate.name}</span><input aria-label={`Select ${candidate.name}`} type="checkbox" checked={selected.some((item) => item.id === candidate.id)} disabled={!selected.some((item) => item.id === candidate.id) && selected.length >= 3} onChange={() => toggleCandidate(candidate)} /></label>)}</div></div>
        {error && <div role="alert" className="mt-4 rounded-xl bg-[#fdf0ee] px-4 py-3 text-sm text-[#9b4842]"><p>{error.message}</p><p className="mt-1 text-xs">{recoveryGuidance(error.code)}</p><button type="button" onClick={() => { cancelActiveRun(); setError(null); }} className="mt-2 font-semibold underline underline-offset-4">Review inputs and retry</button></div>}
        <button disabled={selected.length < 2} onClick={startTryOn} className="mt-7 w-full rounded-xl bg-[#1f4f3c] px-5 py-4 font-semibold text-white transition hover:bg-[#173f2f] disabled:cursor-not-allowed disabled:bg-[#aebbb1]">Generate first virtual try-on →</button><p className="mt-3 text-center text-xs text-[#68766d]">No automatic retries. Polling stops on success, failure, or timeout.</p>
      </section>
    </section><footer className="px-6 pb-8 text-center text-xs text-[#68766d]">Built by Muhamad Ridwan Alfarizi</footer>
  </main>;
}

function Field({ id, name, label, value, onChange }: { id: string; name: string; label: string; value: string; onChange: (value: string) => void }) { return <label htmlFor={id} className="text-sm font-medium">{label}<input id={id} name={name} aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 w-full rounded-xl border border-[#dce3da] px-3 py-3 text-sm outline-none focus:border-[#1f4f3c]" /></label>; }
function Processing({ task }: { task: { id: string; startedAt: number } | null }) { return <main className="min-h-screen bg-[#f8f7f3] px-6 py-16 text-[#19231f]"><section className="mx-auto max-w-xl rounded-[2rem] bg-white p-10 shadow-sm"><p className="text-xs font-semibold tracking-[.2em] text-[#68766d]">FITSURE • YOUCAM VTO</p><h1 className="mt-4 text-4xl font-semibold">Generating one real try-on.</h1><div className="mt-10 space-y-5">{["Uploading user photo", "Uploading garment image", "Creating YouCam task", "Polling for result"].map((step, index) => <div key={step} className="flex items-center gap-4"><span className="grid h-8 w-8 place-items-center rounded-full bg-[#1f4f3c] text-sm text-white">{index + 1}</span><span className="font-medium">{step}</span></div>)}</div><p className="mt-10 text-sm text-[#68766d]">Polling every 3 seconds. This task stops after one minute if no result is available.</p>{task && <p className="mt-2 text-xs text-[#68766d]">Task: {task.id.slice(0, 12)}…</p>}</section></main>; }
function UploadCard({ title, description, preview, inputLabel, onChange, onRemove }: { title: string; description: string; preview: string | null; inputLabel: string; onChange: (event: ChangeEvent<HTMLInputElement>) => void; onRemove: () => void }) {
  return <section className="rounded-xl border border-dashed border-[#9eb2a2] bg-[#f7faf6] p-4 text-sm">
    <p className="font-semibold">{title}</p>
    <label className="mt-3 block text-xs font-medium text-[#526057]">{preview ? "Replace image" : description}<input aria-label={inputLabel} type="file" accept="image/jpeg,image/png" onClick={(event) => { event.currentTarget.value = ""; }} onChange={onChange} className="mt-2 block w-full text-xs" /></label>
    {preview && <><span role="img" aria-label={`${title} local preview`} className="mt-3 block h-28 rounded-lg border border-[#dce3da] bg-cover bg-center" style={{ backgroundImage: `url(${preview})` }} /><button type="button" onClick={onRemove} className="mt-3 text-xs font-semibold text-[#9b4842] underline underline-offset-4">Remove {title.toLowerCase()}</button></>}
  </section>;
}
function Verdict({ verdict }: { verdict: Candidate["verdict"] }) { const styles = verdict === "Buy" ? "bg-[#e5eee8] text-[#1f4f3c]" : verdict === "Consider" ? "bg-[#fff2df] text-[#97692e]" : "bg-[#f4e7e6] text-[#9b4842]"; return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${styles}`}>{verdict}</span>; }
function Results({ brief, selected, summary, result, activeCandidateId, restart }: { brief: PurchaseBrief; selected: Candidate[]; summary: ReturnType<typeof getDecisionSummary>; result: TryOnResult | null; activeCandidateId?: string; restart: () => void }) { return <main className="min-h-screen bg-[#f8f7f3] pb-16 text-[#19231f]"><header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6"><button onClick={restart} className="font-semibold">← FitSure <span className="font-normal text-[#68766d]">by Cartor Labs</span></button><span className="rounded-full bg-[#e5eee8] px-3 py-1 text-xs font-semibold text-[#1f4f3c]">Purchase decision ready</span></header><section className="mx-auto max-w-6xl px-6"><p className="text-xs font-semibold tracking-[.18em] text-[#68766d]">YOUR DECISION BOARD</p><h1 className="mt-2 text-4xl font-semibold">{brief.occasion}, made clearer.</h1><p className="mt-3 max-w-2xl text-[#526057]">{summary.headline}</p><div className="mt-8 grid gap-5 lg:grid-cols-3">{selected.map((candidate) => <article key={candidate.id} className="overflow-hidden rounded-[1.5rem] bg-white shadow-sm"><div role="img" aria-label={candidate.id === activeCandidateId && result?.generatedImage ? `Real YouCam result for ${candidate.name}` : `Mock try-on for ${candidate.name}`} className="h-48 bg-gradient-to-br from-[#dce5dc] via-[#b8c7bc] to-[#80978a] bg-cover bg-center p-5" style={candidate.id === activeCandidateId && result?.generatedImage ? { backgroundImage: `url(${result.generatedImage})` } : undefined}><div className="flex h-full items-end"><span className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold">{candidate.id === activeCandidateId && result?.generatedImage ? "Real YouCam VTO" : "Mock try-on"} • {candidate.category}</span></div></div><div className="p-5"><div className="flex items-start justify-between"><div><h2 className="text-lg font-semibold">{candidate.name}</h2><p className="text-sm text-[#68766d]">{candidate.price}</p></div><Verdict verdict={candidate.verdict} /></div><div className="mt-5 space-y-3">{Object.entries(candidate.scores).map(([key, value]) => <div key={key}><div className="mb-1 flex justify-between text-xs"><span className="capitalize">{key.replace("_", " ")}</span><span>{value}/5</span></div><div className="h-1.5 rounded-full bg-[#edf0eb]"><div className="h-1.5 rounded-full bg-[#1f4f3c]" style={{ width: `${value * 20}%` }} /></div></div>)}</div><p className="mt-5 border-t border-[#edf0eb] pt-4 text-sm"><strong>Trade-off:</strong> {candidate.tradeoff}</p></div></article>)}</div>{result && <p className="mt-4 text-sm text-[#526057]">YouCam processing time: {(result.processingMs / 1000).toFixed(1)} seconds.</p>}<section className="mt-8 grid gap-5 lg:grid-cols-[1.35fr_.65fr]"><article className="rounded-[1.5rem] bg-[#1f4f3c] p-7 text-white"><p className="text-xs font-semibold tracking-[.18em] text-[#b7d0bd]">COMPARATIVE EVIDENCE</p><h2 className="mt-3 text-2xl font-semibold">Why {summary.winner.name} leads this brief</h2><p className="mt-4 leading-7 text-[#e1eee2]">{summary.explanation}</p><div className="mt-5 rounded-xl bg-white/10 p-4 text-sm"><strong>What you trade for it:</strong> {summary.winner.tradeoff}</div></article><article className="rounded-[1.5rem] bg-[#fff2df] p-7"><p className="text-xs font-semibold tracking-[.18em] text-[#97692e]">CONFIDENCE BOUNDARY</p><h2 className="mt-3 text-xl font-semibold">Useful, not overconfident.</h2><p className="mt-3 text-sm leading-6">FitSure can compare styling, color relationships, occasion alignment, wardrobe compatibility, and relative versatility.</p><p className="mt-3 text-sm leading-6">It cannot guarantee physical fit, comfort, fabric feel, stitch quality, movement, or perfect real-world color accuracy.</p></article></section>{selected.some((candidate) => candidate.verdict === "Skip for this purpose") && <section className="mt-6 rounded-[1.5rem] border border-[#e5d7c2] bg-white p-7"><p className="text-xs font-semibold tracking-[.18em] text-[#97692e]">RETAILER RECOVERY • MOCK</p><h2 className="mt-2 text-xl font-semibold">Keep the decision useful.</h2><p className="mt-2 text-[#526057]">This option is less aligned with an interview brief. Suggest a more structured silhouette in the same budget range instead of pushing an unsuitable purchase.</p></section>}</section></main>; }
function normalizeError(value: unknown): ApiError { return value && typeof value === "object" && "message" in value ? value as ApiError : { code: "server_error", message: "Something went wrong while contacting YouCam." }; }
function recoveryGuidance(code: string) {
  if (code === "rate_limited") return "Wait briefly before submitting one manual retry.";
  if (code === "insufficient_balance") return "Add API units before a manual retry; FitSure will not retry automatically.";
  if (code === "timeout") return "The task stopped safely. You can review the same inputs before one manual retry.";
  if (code === "invalid_image" || code === "invalid_garment") return "Replace the relevant image or category, then try again.";
  if (code === "unauthorized") return "Check the server configuration without exposing credentials to the browser.";
  return "Review the inputs and retry manually when you are ready.";
}
