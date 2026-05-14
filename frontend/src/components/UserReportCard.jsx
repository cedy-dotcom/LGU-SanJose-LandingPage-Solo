import React from "react";
import { AlertCircle, CheckCircle, Clock, MessageCircle, Trash2 } from "lucide-react";

const getStatusIcon = (status) => {
  switch (status) {
    case "PENDING":
      return <Clock size={16} className="text-amber-600" />;
    case "IN_PROGRESS":
      return <AlertCircle size={16} className="text-sky-600" />;
    case "RESOLVED":
      return <CheckCircle size={16} className="text-emerald-600" />;
    default:
      return null;
  }
};

const getStatusColor = (status) => {
  switch (status) {
    case "PENDING":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "IN_PROGRESS":
      return "bg-sky-50 text-sky-800 border-sky-200";
    case "RESOLVED":
      return "bg-emerald-50 text-emerald-800 border-emerald-200";
    default:
      return "bg-slate-50 text-slate-800 border-slate-200";
  }
};

const getCategoryColor = (category) => {
  const colors = {
    INFRASTRUCTURE: "bg-orange-50 text-orange-700",
    UTILITIES: "bg-violet-50 text-violet-700",
    SANITATION: "bg-emerald-50 text-emerald-700",
    PUBLIC_SAFETY: "bg-rose-50 text-rose-700",
    HUMAN_SERVICES: "bg-sky-50 text-sky-700",
    ENVIRONMENT: "bg-green-50 text-green-700",
    TRANSPORTATION: "bg-indigo-50 text-indigo-700",
    GOVERNMENT_SERVICES: "bg-cyan-50 text-cyan-700",
    EMERGENCY: "bg-pink-50 text-pink-700",
    OTHER: "bg-slate-50 text-slate-700",
  };

  return colors[category] || colors.OTHER;
};

export default function UserReportCard({ report, unreadCount = 0, onSelect, onDelete }) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect?.(report.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect?.(report.id);
        }
      }}
      className="group w-full rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 cursor-pointer"
    >
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-semibold text-slate-900 leading-snug wrap-break-word overflow-hidden">
                {report.title}
              </h4>
              {unreadCount > 0 && (
                <span className="shrink-0 inline-flex items-center justify-center min-w-5 h-5 text-xs font-bold text-white bg-red-500 rounded-full animate-pulse">
                  {unreadCount}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <div
              className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${getStatusColor(
                report.status
              )}`}
            >
              {getStatusIcon(report.status)}
              {report.status}
            </div>
            {report.status !== "RESOLVED" && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete?.(report.id);
                }}
                className="rounded-full border border-rose-200 bg-rose-50 p-1.5 text-rose-500 transition hover:bg-rose-100 hover:text-rose-700"
                title="Delete report"
              >
                <Trash2 size={12} />
              </button>
            )}
          </div>
        </div>

        <p className="mt-2 text-xs text-slate-600 leading-relaxed line-clamp-2">
          {report.description}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${getCategoryColor(
              report.category
            )}`}
          >
            {report.category}
          </span>
          <span className="text-xs font-medium text-slate-500">
            {new Date(report.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        </div>
      </div>
    </div>
  );
}
