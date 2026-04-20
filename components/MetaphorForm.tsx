"use client";

import { useRef, useState, useTransition } from "react";
import { PlusCircle, Loader2 } from "lucide-react";
import { addMetaphor } from "@/app/actions";

type Feedback =
  | { type: "error"; message: string }
  | { type: "success" }
  | { type: "incremented"; count: number };

export default function MetaphorForm() {
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function validate(text: string): string | null {
    if (!text || text.trim() === "") return "Veuillez saisir une métaphore avant de soumettre.";
    if (text.trim().length < 4) return "La métaphore est trop courte (minimum 4 caractères).";
    return null;
  }

  async function handleSubmit(formData: FormData) {
    setFeedback(null);
    const text = formData.get("text") as string;
    const clientError = validate(text);
    if (clientError) {
      setFeedback({ type: "error", message: clientError });
      return;
    }

    startTransition(async () => {
      const result = await addMetaphor(formData);

      if (result?.error) {
        setFeedback({ type: "error", message: result.error });
      } else if (result?.incremented) {
        setFeedback({ type: "incremented", count: result.count });
        formRef.current?.reset();
        setTimeout(() => setFeedback(null), 5000);
      } else {
        setFeedback({ type: "success" });
        formRef.current?.reset();
        setTimeout(() => setFeedback(null), 4000);
      }
    });
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <h2 className="text-lg font-semibold text-gray-700 mb-4">
        Enregistrer une métaphore
      </h2>

      <form ref={formRef} action={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          name="text"
          placeholder="Saisir la métaphore du patron..."
          disabled={isPending}
          className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400
                     focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent
                     disabled:opacity-60 transition"
          autoComplete="off"
        />
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800
                     text-white font-medium rounded-xl shadow-sm transition
                     disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isPending ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Enregistrement…
            </>
          ) : (
            <>
              <PlusCircle size={18} />
              Ajouter
            </>
          )}
        </button>
      </form>

      {feedback?.type === "error" && (
        <div className="mt-3 flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          <span className="mt-0.5">⚠️</span>
          <span>{feedback.message}</span>
        </div>
      )}

      {(feedback?.type === "success" || feedback?.type === "incremented") && (
        <div className="mt-3 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
          Enregistré !{" "}
          {feedback.type === "incremented" && (
            <span className="font-semibold">
              Le patron l&apos;a dit {feedback.count} fois au total.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
