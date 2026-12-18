import { useState, type FormEvent } from "react";
import { CheckCircle2, ClipboardCheck, Send, Star } from "lucide-react";
import { PlayerNavBar } from "@/layouts/player/PlayerNavBar";
import { toast } from "@/shared/utils/toast";

interface SurveyResponse {
  id: number;
  role: "CLIENT" | "PITCH_OWNER";
  easeOfUse: number;
  usefulness: number;
  speedRating: number;
  overallSatisfaction: number;
  feedback: string;
  submittedAt: string;
}

const SURVEY_STORAGE_KEY = "soccer_booker_mvp_survey_v1";

function loadResponses(): SurveyResponse[] {
  try {
    const raw = window.localStorage.getItem(SURVEY_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SurveyResponse[]) : [];
  } catch {
    return [];
  }
}

export function SurveyPage() {
  const [role, setRole] = useState<"CLIENT" | "PITCH_OWNER">("CLIENT");
  const [easeOfUse, setEaseOfUse] = useState(5);
  const [usefulness, setUsefulness] = useState(5);
  const [speedRating, setSpeedRating] = useState(5);
  const [overallSatisfaction, setOverallSatisfaction] = useState(5);
  const [feedback, setFeedback] = useState("");
  const [responses, setResponses] = useState<SurveyResponse[]>(() => loadResponses());
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const entry: SurveyResponse = {
      id: Date.now(),
      role,
      easeOfUse,
      usefulness,
      speedRating,
      overallSatisfaction,
      feedback: feedback.trim(),
      submittedAt: new Date().toISOString(),
    };
    const next = [entry, ...responses];
    setResponses(next);
    window.localStorage.setItem(SURVEY_STORAGE_KEY, JSON.stringify(next));
    setSubmitted(true);
    setFeedback("");
    toast.success("Cảm ơn bạn đã gửi phiếu khảo sát Soccer Booker MVP!");
  };

  const renderLikert = (
    label: string,
    value: number,
    onChange: (v: number) => void,
  ) => (
    <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-slate-800">{label}</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
          <Star size={12} className="fill-current" /> {value}/5
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {[1, 2, 3, 4, 5].map((score) => (
          <button
            key={score}
            type="button"
            onClick={() => onChange(score)}
            className={`h-9 min-w-[44px] rounded-lg border text-sm font-bold transition ${
              value === score
                ? "border-[#005E2E] bg-[#005E2E] text-white shadow-sm"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            {score}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#005E2E] to-[#29721D]">
      <PlayerNavBar />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="rounded-2xl bg-white p-6 shadow-xl sm:p-8">
          <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-[#005E2E]">
              <ClipboardCheck size={24} />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                Phiếu Khảo Sát Trải Nghiệm Soccer Booker (TAM / SUS)
              </h1>
              <p className="text-xs text-slate-500 sm:text-sm">
                Nhóm 04 – Lớp 173820 · Đánh giá phiên bản Demo CS-18 (Zero PII)
              </p>
            </div>
          </div>

          {submitted && (
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
              <CheckCircle2 size={20} className="shrink-0 text-emerald-600" />
              <span>
                Đã ghi nhận đánh giá của bạn (tổng {responses.length} lượt phản hồi trên trình duyệt này).
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-800">
                1. Vai trò trải nghiệm của bạn:
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setRole("CLIENT")}
                  className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
                    role === "CLIENT"
                      ? "border-[#005E2E] bg-emerald-50 text-[#005E2E]"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  Khách đặt sân & Ghép kèo (CLIENT)
                </button>
                <button
                  type="button"
                  onClick={() => setRole("PITCH_OWNER")}
                  className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
                    role === "PITCH_OWNER"
                      ? "border-[#005E2E] bg-emerald-50 text-[#005E2E]"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  Chủ sân / Quản lý cụm sân (PITCH_OWNER)
                </button>
              </div>
            </div>

            {renderLikert(
              "2. Giao diện dễ hiểu, dễ thao tác đặt sân / quản lý (TAM - PEOU):",
              easeOfUse,
              setEaseOfUse,
            )}
            {renderLikert(
              "3. Tính năng giữ chỗ 4h, bản đồ GPS & ghép kèo hữu ích thực tế (TAM - PU):",
              usefulness,
              setUsefulness,
            )}
            {renderLikert(
              "4. Tốc độ phản hồi trang & độ ổn định khi thao tác:",
              speedRating,
              setSpeedRating,
            )}
            {renderLikert(
              "5. Mức độ hài lòng chung & sẵn sàng giới thiệu (SUS):",
              overallSatisfaction,
              setOverallSatisfaction,
            )}

            <div className="space-y-2">
              <label
                htmlFor="survey-feedback"
                className="block text-sm font-bold text-slate-800"
              >
                6. Góp ý cải thiện thêm (tùy chọn):
              </label>
              <textarea
                id="survey-feedback"
                rows={3}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Nhập nhận xét về giao diện, luồng đặt cọc, ghép kèo hoặc quản lý sân..."
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-[#005E2E] focus:ring-2 focus:ring-emerald-200"
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#005E2E] px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#004622]"
            >
              <Send size={16} />
              Gửi Phiếu Khảo Sát
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
