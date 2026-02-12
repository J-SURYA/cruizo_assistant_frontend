import React, { useState, memo } from "react";
import {
  FileText,
  ChevronDown,
  ChevronUp,
  Tag,
  BookOpen,
  Scale,
  HelpCircle,
  Shield,
  ExternalLink,
} from "lucide-react";
import { DOCUMENT_COLORS, DOCUMENT_ROUTES, DEFAULT_DOCUMENT_COLORS } from "@/constants";
import { API_CONFIG } from "@/config";
import type { DocumentEmbedding } from "@/types";

interface DocumentCardProps {
  document: DocumentEmbedding;
  onSelect?: (doc: DocumentEmbedding) => void;
}

// Get icon based on document type
const getDocTypeIcon = (docType: string) => {
  const icons: Record<string, React.ReactNode> = {
    terms: <Scale className="w-4 h-4" />,
    faq: <HelpCircle className="w-4 h-4" />,
    policy: <Shield className="w-4 h-4" />,
    guide: <BookOpen className="w-4 h-4" />,
  };
  return icons[docType] || <FileText className="w-4 h-4" />;
};

// Get navigation route based on document type
const getDocumentRoute = (docType: string): string => {
  const baseUrl = API_CONFIG.EXTERNAL_URLS.MAIN_FRONTEND;
  const path =
    DOCUMENT_ROUTES[docType.toLowerCase() as keyof typeof DOCUMENT_ROUTES] ||
    "/helpcentre";
  return `${baseUrl}${path}`;
};

const DocumentCard: React.FC<DocumentCardProps> = ({ document, onSelect }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const colors =
    DOCUMENT_COLORS[document.doc_type as keyof typeof DOCUMENT_COLORS] ||
    DEFAULT_DOCUMENT_COLORS;

  const formatDocType = (type: string) =>
    type.charAt(0).toUpperCase() + type.slice(1);

  const relevancePercent = Math.round(document.score * 100);

  const handleNavigateToDocument = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = getDocumentRoute(document.doc_type);
    window.location.href = url;
  };

  return (
    <div
      className={`bg-gradient-to-br ${colors.bg} rounded-lg sm:rounded-xl border ${colors.border} overflow-hidden w-[280px] sm:w-[320px] flex-shrink-0 transition-all duration-300 hover:shadow-lg cursor-pointer`}
      onClick={() => onSelect?.(document)}
    >
      {/* Header */}
      <div className="px-3 sm:px-4 py-2.5 sm:py-3 border-b border-slate-200/50 dark:border-slate-700/50">
        <div className="flex items-center justify-between mb-2 gap-2">
          <span
            className={`flex items-center gap-1 text-xs font-semibold px-2 sm:px-2.5 py-1 rounded-full flex-shrink-0 ${colors.badge}`}
          >
            {getDocTypeIcon(document.doc_type)}
            <span className="hidden sm:inline">
              {formatDocType(document.doc_type)}
            </span>
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {relevancePercent}%
          </span>
        </div>
        <h3
          className={`font-semibold text-xs sm:text-sm ${colors.text} line-clamp-2`}
        >
          {document.title}
        </h3>
      </div>

      {/* Content Preview */}
      <div className="px-3 sm:px-4 py-2.5 sm:py-3">
        <p
          className={`text-xs text-slate-600 dark:text-slate-400 ${
            isExpanded ? "" : "line-clamp-2 sm:line-clamp-3"
          }`}
        >
          {document.content_preview}
        </p>

        {document.content_preview.length > 150 && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
            className={`flex items-center gap-1 text-xs font-medium mt-2 ${colors.text} hover:underline`}
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-3 h-3" />
                Show less
              </>
            ) : (
              <>
                <ChevronDown className="w-3 h-3" />
                Show more
              </>
            )}
          </button>
        )}
      </div>

      {/* Tags */}
      {document.metadata.tags && document.metadata.tags.length > 0 && (
        <div className="px-3 sm:px-4 pb-2 sm:pb-3">
          <div className="flex items-center gap-1 flex-wrap">
            <Tag className="w-3 h-3 text-slate-400 flex-shrink-0" />
            {document.metadata.tags.slice(0, 3).map((tag, idx) => (
              <span
                key={idx}
                className="text-xs bg-white/50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded-full text-center"
              >
                {tag}
              </span>
            ))}
            {document.metadata.tags.length > 3 && (
              <span className="text-xs text-slate-400">
                +{document.metadata.tags.length - 3}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="px-3 sm:px-4 py-2 sm:py-2.5 bg-white/30 dark:bg-slate-900/30 border-t border-slate-200/50 dark:border-slate-700/50">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400 flex-shrink-0">
            <FileText className="w-3 h-3" />
            <span className="hidden sm:inline">
              Section{" "}
              {document.metadata.section_order || document.chunk_index + 1}
            </span>
            <span className="sm:hidden">
              S{document.metadata.section_order || document.chunk_index + 1}
            </span>
          </span>
          <div className="flex items-center gap-1">
            {document.metadata.version && (
              <span className="text-slate-500 dark:text-slate-400 flex-shrink-0">
                v{document.metadata.version}
              </span>
            )}
            <button
              onClick={handleNavigateToDocument}
              className={`flex items-center gap-1 text-xs font-medium px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg transition-all ${colors.text} bg-white/50 dark:bg-slate-700/50 hover:bg-white/70 dark:hover:bg-slate-700 border border-slate-200/50 dark:border-slate-600/50 active:scale-95 whitespace-nowrap`}
              title={`View ${formatDocType(document.doc_type)}`}
            >
              <span className="hidden sm:inline">View</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

DocumentCard.displayName = "DocumentCard";

export default memo(DocumentCard);
