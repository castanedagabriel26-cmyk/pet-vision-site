import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { Sparkles, ChevronRight, X } from "lucide-react";
import { getRecommendations } from "@/lib/api";
import { toast } from "sonner";

const STEPS = [
  { key: "pet_type", label: "Companion", options: [
    { v: "dog", t: "Dog" }, { v: "cat", t: "Cat" }
  ]},
  { key: "pet_size", label: "Size", options: [
    { v: "small", t: "Small" }, { v: "medium", t: "Medium" }, { v: "large", t: "Large" }
  ]},
  { key: "pet_age", label: "Life stage", options: [
    { v: "puppy", t: "Young" }, { v: "adult", t: "Adult" }, { v: "senior", t: "Senior" }
  ]},
  { key: "activity_level", label: "Energy", options: [
    { v: "low", t: "Calm" }, { v: "medium", t: "Balanced" }, { v: "high", t: "Spirited" }
  ]},
  { key: "needs", label: "Priorities", multi: true, options: [
    { v: "play", t: "Play" }, { v: "comfort", t: "Comfort" },
    { v: "nutrition", t: "Nutrition" }, { v: "grooming", t: "Grooming" }, { v: "style", t: "Style" }
  ]},
];

export default function Recommender({ open, onClose }) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState({ needs: [] });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const current = STEPS[step];

  const pick = (val) => {
    if (current.multi) {
      setProfile((p) => {
        const arr = new Set(p.needs);
        arr.has(val) ? arr.delete(val) : arr.add(val);
        return { ...p, needs: Array.from(arr) };
      });
    } else {
      setProfile((p) => ({ ...p, [current.key]: val }));
      setTimeout(() => setStep((s) => s + 1), 250);
    }
  };

  const submit = async () => {
    setLoading(true);
    try {
      const data = await getRecommendations(profile);
      setResult(data);
      setStep(STEPS.length);
    } catch (e) {
      toast.error("Could not load recommendations");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep(0); setProfile({ needs: [] }); setResult(null);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[var(--bg)]/95 backdrop-blur-md flex items-center justify-center px-6" data-testid="recommender-modal">
      <button onClick={() => { reset(); onClose(); }} className="absolute top-6 right-6 h-10 w-10 flex items-center justify-center" data-testid="recommender-close">
        <X size={20} />
      </button>

      <div className="w-full max-w-2xl">
        <div className="label-eyebrow mb-4 flex items-center gap-2">
          <Sparkles size={14} /> AI Curation
        </div>

        <AnimatePresence mode="wait">
          {step < STEPS.length && (
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.35 }}
            >
              <h2 className="font-serif text-4xl md:text-5xl tracking-tight leading-tight mb-2">{current.label}</h2>
              <p className="text-sm text-[var(--text-muted)] mb-10">Step {step + 1} of {STEPS.length}</p>

              <div className={`grid gap-4 ${current.options.length > 3 ? "grid-cols-2 md:grid-cols-3" : "grid-cols-1 sm:grid-cols-3"}`}>
                {current.options.map((opt) => {
                  const isSelected = current.multi
                    ? profile.needs.includes(opt.v)
                    : profile[current.key] === opt.v;
                  return (
                    <button
                      key={opt.v}
                      onClick={() => pick(opt.v)}
                      className={`p-6 text-left transition-all border ${
                        isSelected
                          ? "border-[var(--primary)] bg-[var(--surface)]"
                          : "border-[var(--border)] hover:border-[var(--primary)]"
                      }`}
                      data-testid={`reco-option-${opt.v}`}
                    >
                      <span className="font-serif text-2xl">{opt.t}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-10 flex items-center justify-between">
                <button
                  disabled={step === 0}
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  className="text-sm text-[var(--text-muted)] hover:text-[var(--primary)] disabled:opacity-30"
                  data-testid="reco-back"
                >
                  ← Back
                </button>
                {current.multi && (
                  <button
                    onClick={submit}
                    disabled={profile.needs.length === 0 || loading}
                    className="btn-primary px-7 py-3 text-sm tracking-wider uppercase flex items-center gap-2 disabled:opacity-40"
                    data-testid="reco-submit"
                  >
                    {loading ? "Curating…" : <>Reveal picks <ChevronRight size={16} /></>}
                  </button>
                )}
              </div>
            </motion.div>
          )}

          {step === STEPS.length && result && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              data-testid="reco-results"
            >
              <h2 className="font-serif text-4xl md:text-5xl tracking-tight leading-tight mb-3">Your three.</h2>
              <p className="text-sm text-[var(--text-muted)] mb-8">{result.summary}</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {result.recommendations.map((r, i) => (
                  <Link
                    key={r.product.id}
                    to={`/product/${r.product.id}`}
                    onClick={() => { reset(); onClose(); }}
                    className="group block"
                    data-testid={`reco-pick-${r.product.id}`}
                  >
                    <div className="aspect-[4/5] overflow-hidden mb-3" style={{ background: "var(--surface)" }}>
                      <img src={r.product.image} alt={r.product.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    </div>
                    <h3 className="font-serif text-xl">{r.product.name}</h3>
                    <p className="text-xs text-[var(--text-muted)] mt-2 italic">"{r.reason}"</p>
                  </Link>
                ))}
              </div>
              <button onClick={reset} className="mt-8 text-sm link-underline" data-testid="reco-retry">
                Curate again
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
