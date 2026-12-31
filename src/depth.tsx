import {
  type ChangeEvent as ReactChangeEvent,
  type ClipboardEvent as ReactClipboardEvent,
  type DragEvent as ReactDragEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  Fragment,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  GlassButton,
  GlassPromptInput,
  type GlassChartPoint,
  type GlassTone,
} from "./components";

/* Glassri UI depth set, wave E for 0.5.0.
   AI thread depth, accessible charts plus new chart types, form depth.
   Original implementation, zero runtime dependencies, matte Liquid Glass,
   champagne accents, reading first. Styles live in src/depth.css and use
   the shared glassri tokens. Import depth.css after glassri.css, or let
   the coordinator merge it into glassri.css. */

function cx(...parts: Array<string | false | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

const TONE_HEX: Record<GlassTone, string> = {
  champagne: "#c9a86a",
  emerald: "#2fbf9b",
  sapphire: "#6ea8ff",
  amethyst: "#b18cff",
  rose: "#ff8fab",
};

const TONE_RGB: Record<GlassTone, string> = {
  champagne: "201, 168, 106",
  emerald: "47, 191, 155",
  sapphire: "110, 168, 255",
  amethyst: "177, 140, 255",
  rose: "255, 143, 171",
};

function plainNumber(value: number): string {
  return value.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

/* ------------------------------------------------------------------ */
/* 5. AI thread depth                                                  */
/* ------------------------------------------------------------------ */

/* Attachments */

export type GlassAttachmentStatus = "ready" | "uploading" | "error";

export interface GlassAttachment {
  id: string;
  name: string;
  /** Size in bytes. */
  size?: number;
  /** MIME type, for example "application/pdf". Drives the type icon. */
  type?: string;
  status?: GlassAttachmentStatus;
  /** Upload progress, 0 to 100. Shown while status is "uploading". */
  progress?: number;
  /** The source File when the attachment came from drop, paste, or picker. */
  file?: File;
}

export function formatGlassFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes / 1024;
  let unit = units[0];
  for (let index = 1; index < units.length && value >= 1024; index += 1) {
    value /= 1024;
    unit = units[index];
  }
  return `${value >= 100 ? Math.round(value) : value.toFixed(1)} ${unit}`;
}

function attachmentGlyph(attachment: GlassAttachment): string {
  const type = (attachment.type ?? "").toLowerCase();
  const name = attachment.name.toLowerCase();
  if (type.startsWith("image/")) return "▣";
  if (type.startsWith("audio/")) return "♪";
  if (type.startsWith("video/")) return "▶";
  if (type.includes("pdf") || name.endsWith(".pdf")) return "▤";
  if (type.includes("zip") || type.includes("compressed") || /\.(zip|tar|gz|rar|7z)$/.test(name)) return "▦";
  if (type.startsWith("text/") || /\.(txt|md|csv|json|ts|tsx|js|jsx|py|html|css)$/.test(name)) return "☰";
  if (type.includes("sheet") || type.includes("excel") || /\.(xls|xlsx|numbers)$/.test(name)) return "▦";
  return "◇";
}

function attachmentKindLabel(attachment: GlassAttachment): string {
  const type = (attachment.type ?? "").toLowerCase();
  const extension = attachment.name.includes(".")
    ? attachment.name.split(".").pop()?.toUpperCase()
    : undefined;
  if (type.startsWith("image/")) return "Image";
  if (type.startsWith("audio/")) return "Audio";
  if (type.startsWith("video/")) return "Video";
  if (type.includes("pdf")) return "PDF";
  return extension && extension.length <= 5 ? extension : "File";
}

export interface GlassAttachmentChipProps {
  attachment: GlassAttachment;
  onRemove?: (attachment: GlassAttachment) => void;
  className?: string;
}

/* One attached file: type icon, name, kind and size, remove button, and
   an upload progress bar while status is "uploading". */
export function GlassAttachmentChip({ attachment, onRemove, className }: GlassAttachmentChipProps) {
  const status = attachment.status ?? "ready";
  const progress = clamp(attachment.progress ?? 0, 0, 100);
  const meta = [
    attachmentKindLabel(attachment),
    attachment.size !== undefined ? formatGlassFileSize(attachment.size) : null,
    status === "uploading" ? `${Math.round(progress)}%` : null,
    status === "error" ? "Failed" : null,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <span
      className={cx("glassri-attach-chip", status !== "ready" && `glassri-attach-chip--${status}`, className)}
      aria-label={`${attachment.name}${meta ? `, ${meta}` : ""}`}
    >
      <span className="glassri-attach-chip__icon" aria-hidden="true">
        {attachmentGlyph(attachment)}
      </span>
      <span className="glassri-attach-chip__text">
        <span className="glassri-attach-chip__name">{attachment.name}</span>
        {meta ? <small>{meta}</small> : null}
      </span>
      {onRemove ? (
        <button
          type="button"
          className="glassri-attach-chip__remove"
          aria-label={`Remove ${attachment.name}`}
          onClick={() => onRemove(attachment)}
        >
          ×
        </button>
      ) : null}
      {status === "uploading" ? (
        <span
          className="glassri-attach-chip__progress"
          role="progressbar"
          aria-label={`Uploading ${attachment.name}`}
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span style={{ transform: `scaleX(${progress / 100})` }} />
        </span>
      ) : null}
    </span>
  );
}

export type GlassAttachmentRejectReason = "too-many" | "too-large" | "type";

export interface UseGlassAttachmentsOptions {
  /** Maximum number of attachments kept. Extra files are rejected. */
  maxFiles?: number;
  /** Maximum size per file, in bytes. */
  maxSize?: number;
  /** Accepted types: MIME types, "image/*" style prefixes, or ".pdf". */
  accept?: string[];
  initial?: GlassAttachment[];
  onChange?: (attachments: GlassAttachment[]) => void;
  onReject?: (file: File, reason: GlassAttachmentRejectReason) => void;
}

export interface GlassAttachmentHandlers {
  onDragEnter: (event: ReactDragEvent<HTMLElement>) => void;
  onDragOver: (event: ReactDragEvent<HTMLElement>) => void;
  onDragLeave: (event: ReactDragEvent<HTMLElement>) => void;
  onDrop: (event: ReactDragEvent<HTMLElement>) => void;
  onPaste: (event: ReactClipboardEvent<HTMLElement>) => void;
}

export interface UseGlassAttachmentsResult {
  attachments: GlassAttachment[];
  /** True while files are dragged over the element the handlers sit on. */
  dragging: boolean;
  addFiles: (files: FileList | File[] | Iterable<File>) => void;
  removeAttachment: (id: string) => void;
  clear: () => void;
  /** Spread on a composer wrapper: drag, drop, and paste handling. */
  handlers: GlassAttachmentHandlers;
}

function fileAccepted(file: File, accept: string[]): boolean {
  if (accept.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept.some((rule) => {
    const normalized = rule.trim().toLowerCase();
    if (!normalized) return false;
    if (normalized.startsWith(".")) return name.endsWith(normalized);
    if (normalized.endsWith("/*")) return type.startsWith(normalized.slice(0, -1));
    return type === normalized;
  });
}

/* Attachment state plus drag, drop, and paste handling for a composer.
   Spread `handlers` on the composer wrapper element. Paste only takes
   over when the clipboard actually carries files, so pasting text into
   the prompt keeps working. */
export function useGlassAttachments(options: UseGlassAttachmentsOptions = {}): UseGlassAttachmentsResult {
  const { maxFiles, maxSize, accept, initial, onChange, onReject } = options;
  const [attachments, setAttachments] = useState<GlassAttachment[]>(initial ?? []);
  const attachmentsRef = useRef<GlassAttachment[]>(initial ?? []);
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);
  const counter = useRef(0);
  const optionsRef = useRef({ maxFiles, maxSize, accept, onChange, onReject });
  optionsRef.current = { maxFiles, maxSize, accept, onChange, onReject };

  const commit = useCallback((next: GlassAttachment[]) => {
    attachmentsRef.current = next;
    setAttachments(next);
    optionsRef.current.onChange?.(next);
  }, []);

  const addFiles = useCallback(
    (files: FileList | File[] | Iterable<File>) => {
      const list = Array.from(files as Iterable<File>);
      if (list.length === 0) return;
      const { maxFiles: limit, maxSize: sizeLimit, accept: rules, onReject: reject } = optionsRef.current;
      const next = attachmentsRef.current.slice();
      for (const file of list) {
        if (limit !== undefined && next.length >= limit) {
          reject?.(file, "too-many");
          continue;
        }
        if (sizeLimit !== undefined && file.size > sizeLimit) {
          reject?.(file, "too-large");
          continue;
        }
        if (rules && !fileAccepted(file, rules)) {
          reject?.(file, "type");
          continue;
        }
        counter.current += 1;
        next.push({
          id: `glassri-attachment-${counter.current}-${file.name}-${file.size}`,
          name: file.name,
          size: file.size,
          type: file.type || undefined,
          status: "ready",
          file,
        });
      }
      if (next.length !== attachmentsRef.current.length) commit(next);
    },
    [commit],
  );

  const removeAttachment = useCallback(
    (id: string) => {
      const next = attachmentsRef.current.filter((attachment) => attachment.id !== id);
      if (next.length !== attachmentsRef.current.length) commit(next);
    },
    [commit],
  );

  const clear = useCallback(() => commit([]), [commit]);

  const hasFiles = (event: ReactDragEvent<HTMLElement>) =>
    Array.from(event.dataTransfer?.types ?? []).includes("Files");

  const handlers = useMemo<GlassAttachmentHandlers>(
    () => ({
      onDragEnter: (event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        dragDepth.current += 1;
        setDragging(true);
      },
      onDragOver: (event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
      },
      onDragLeave: (event) => {
        if (!hasFiles(event)) return;
        dragDepth.current = Math.max(0, dragDepth.current - 1);
        if (dragDepth.current === 0) setDragging(false);
      },
      onDrop: (event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        dragDepth.current = 0;
        setDragging(false);
        addFiles(event.dataTransfer.files);
      },
      onPaste: (event) => {
        const files = Array.from(event.clipboardData?.files ?? []);
        if (files.length === 0) return;
        event.preventDefault();
        addFiles(files);
      },
    }),
    [addFiles],
  );

  return { attachments, dragging, addFiles, removeAttachment, clear, handlers };
}

/* Branch picker */

export interface GlassBranchPickerProps {
  /** Zero based index of the branch being shown. */
  index: number;
  count: number;
  onChange: (index: number) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

/* Prev and next through regenerated answer branches, with the position
   read as "2 of 5". Renders nothing when there is a single branch. */
export function GlassBranchPicker({
  index,
  count,
  onChange,
  label = "Answer branch",
  disabled,
  className,
}: GlassBranchPickerProps) {
  if (count <= 1) return null;
  const current = clamp(index, 0, count - 1);
  return (
    <span className={cx("glassri-branch", className)} role="group" aria-label={label}>
      <button
        type="button"
        className="glassri-branch__btn"
        aria-label="Previous branch"
        disabled={disabled || current <= 0}
        onClick={() => onChange(current - 1)}
      >
        ‹
      </button>
      <span className="glassri-branch__count" aria-live="polite">
        {`${current + 1} / ${count}`}
        <span className="glassri-visually-hidden">{`, ${label} ${current + 1} of ${count}`}</span>
      </span>
      <button
        type="button"
        className="glassri-branch__btn"
        aria-label="Next branch"
        disabled={disabled || current >= count - 1}
        onClick={() => onChange(current + 1)}
      >
        ›
      </button>
    </span>
  );
}

/* Reasoning group */

export type GlassReasoningStatus = "done" | "running" | "pending" | "error";

export interface GlassReasoningToolCall {
  name: string;
  status?: GlassReasoningStatus;
  input?: string;
  output?: string;
  duration?: string;
}

export interface GlassReasoningStep {
  id?: string;
  title: string;
  detail?: string;
  status?: GlassReasoningStatus;
  duration?: string;
  toolCalls?: GlassReasoningToolCall[];
}

export interface GlassReasoningGroupProps {
  steps: GlassReasoningStep[];
  title?: string;
  /** Overall duration label, for example "12.4s". */
  duration?: string;
  status?: GlassReasoningStatus;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

function reasoningGlyph(status: GlassReasoningStatus): string {
  if (status === "done") return "✓";
  if (status === "error") return "!";
  if (status === "pending") return "○";
  return "";
}

/* Collapsible reasoning trace. Steps read top to bottom, each step can
   carry its tool call rows with input, output, duration, and status. */
export function GlassReasoningGroup({
  steps,
  title = "Reasoning",
  duration,
  status,
  defaultOpen = false,
  open,
  onOpenChange,
  className,
}: GlassReasoningGroupProps) {
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const isOpen = open ?? innerOpen;
  const panelId = useId();
  const doneCount = steps.filter((step) => (step.status ?? "done") === "done").length;
  const overall: GlassReasoningStatus =
    status ??
    (steps.some((step) => step.status === "error")
      ? "error"
      : steps.some((step) => step.status === "running")
        ? "running"
        : "done");
  const toggle = () => {
    const next = !isOpen;
    setInnerOpen(next);
    onOpenChange?.(next);
  };
  return (
    <section className={cx("glassri-surface", "glassri-surface--soft", "glassri-reasoning", className)}>
      <button
        type="button"
        className="glassri-reasoning__head"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={toggle}
      >
        <span className={cx("glassri-reasoning__mark", `glassri-reasoning__mark--${overall}`)} aria-hidden="true">
          {overall === "running" ? <span className="glassri-reasoning__spinner" /> : reasoningGlyph(overall)}
        </span>
        <span className="glassri-reasoning__title">{title}</span>
        <span className="glassri-reasoning__meta">
          {doneCount} of {steps.length} steps{duration ? ` · ${duration}` : ""}
        </span>
        <span className="glassri-reasoning__chevron" aria-hidden="true">
          ▾
        </span>
      </button>
      {isOpen ? (
        <ol className="glassri-reasoning__steps" id={panelId}>
          {steps.map((step, stepIndex) => {
            const stepStatus = step.status ?? "done";
            return (
              <li key={step.id ?? `${step.title}-${stepIndex}`} className="glassri-reasoning__step">
                <span
                  className={cx("glassri-reasoning__mark", `glassri-reasoning__mark--${stepStatus}`)}
                  aria-hidden="true"
                >
                  {stepStatus === "running" ? (
                    <span className="glassri-reasoning__spinner" />
                  ) : (
                    reasoningGlyph(stepStatus)
                  )}
                </span>
                <span className="glassri-reasoning__step-main">
                  <span className="glassri-reasoning__step-head">
                    <span>{step.title}</span>
                    {step.duration ? <small>{step.duration}</small> : null}
                    <span className="glassri-visually-hidden">Status: {stepStatus}</span>
                  </span>
                  {step.detail ? <span className="glassri-reasoning__detail">{step.detail}</span> : null}
                  {step.toolCalls && step.toolCalls.length > 0 ? (
                    <span className="glassri-reasoning__tools">
                      {step.toolCalls.map((tool, toolIndex) => {
                        const toolStatus = tool.status ?? "done";
                        return (
                          <span
                            key={`${tool.name}-${toolIndex}`}
                            className="glassri-reasoning__tool"
                            aria-label={`Tool call ${tool.name}: ${toolStatus}`}
                          >
                            <span className="glassri-reasoning__tool-head">
                              <span aria-hidden="true">⚙</span>
                              <code>{tool.name}</code>
                              {tool.duration ? <small>{tool.duration}</small> : null}
                              <span className={cx("glassri-reasoning__tool-status", `glassri-reasoning__tool-status--${toolStatus}`)}>
                                {toolStatus === "running" ? (
                                  <span className="glassri-reasoning__spinner" aria-hidden="true" />
                                ) : (
                                  toolStatus
                                )}
                              </span>
                            </span>
                            {tool.input ? (
                              <span className="glassri-reasoning__tool-row">
                                <span>Input</span>
                                <code>{tool.input}</code>
                              </span>
                            ) : null}
                            {tool.output ? (
                              <span className="glassri-reasoning__tool-row">
                                <span>Output</span>
                                <code>{tool.output}</code>
                              </span>
                            ) : null}
                          </span>
                        );
                      })}
                    </span>
                  ) : null}
                </span>
              </li>
            );
          })}
        </ol>
      ) : null}
    </section>
  );
}

/* Approval card */

export type GlassApprovalStatus = "pending" | "approved" | "rejected" | "edited";

export interface GlassApprovalCardProps {
  title: string;
  /** What the agent wants to do, in plain words. */
  summary?: string;
  /** Extra detail under the summary, for example a diff or a payload. */
  detail?: ReactNode;
  status?: GlassApprovalStatus;
  onApprove?: () => void;
  onEdit?: () => void;
  onReject?: () => void;
  approveLabel?: string;
  editLabel?: string;
  rejectLabel?: string;
  disabled?: boolean;
  className?: string;
}

const APPROVAL_RESOLVED: Record<Exclude<GlassApprovalStatus, "pending">, string> = {
  approved: "Approved",
  rejected: "Rejected",
  edited: "Edited and sent",
};

/* Human in the loop gate for an agent action. Pending shows approve,
   edit, and reject. A resolved status swaps the actions for the outcome
   so the thread keeps a readable record of the decision. */
export function GlassApprovalCard({
  title,
  summary,
  detail,
  status = "pending",
  onApprove,
  onEdit,
  onReject,
  approveLabel = "Approve",
  editLabel = "Edit",
  rejectLabel = "Reject",
  disabled,
  className,
}: GlassApprovalCardProps) {
  const resolved = status !== "pending";
  return (
    <section
      className={cx("glassri-surface", "glassri-approval", resolved && `glassri-approval--${status}`, className)}
      aria-label={title}
    >
      <div className="glassri-approval__head">
        <span className="glassri-approval__mark" aria-hidden="true">
          {status === "approved" ? "✓" : status === "rejected" ? "×" : status === "edited" ? "✎" : "✦"}
        </span>
        <span className="glassri-approval__titles">
          <span className="glassri-approval__title">{title}</span>
          {summary ? <span className="glassri-approval__summary">{summary}</span> : null}
        </span>
        {resolved ? (
          <span className={cx("glassri-approval__state", `glassri-approval__state--${status}`)} role="status">
            {APPROVAL_RESOLVED[status]}
          </span>
        ) : null}
      </div>
      {detail ? <div className="glassri-approval__detail">{detail}</div> : null}
      {!resolved ? (
        <div className="glassri-approval__actions">
          {onApprove ? (
            <GlassButton variant="gold" size="sm" disabled={disabled} onClick={onApprove}>
              {approveLabel}
            </GlassButton>
          ) : null}
          {onEdit ? (
            <GlassButton size="sm" disabled={disabled} onClick={onEdit}>
              {editLabel}
            </GlassButton>
          ) : null}
          {onReject ? (
            <GlassButton variant="ghost" size="sm" disabled={disabled} onClick={onReject}>
              {rejectLabel}
            </GlassButton>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

/* Elicitation form */

export type GlassElicitationValue = string | boolean;
export type GlassElicitationValues = Record<string, GlassElicitationValue>;

export interface GlassElicitationTextField {
  id: string;
  label: string;
  type: "text";
  placeholder?: string;
  hint?: string;
  required?: boolean;
  defaultValue?: string;
}

export interface GlassElicitationSelectField {
  id: string;
  label: string;
  type: "select";
  options: Array<{ value: string; label: string }>;
  hint?: string;
  required?: boolean;
  defaultValue?: string;
}

export interface GlassElicitationCheckboxField {
  id: string;
  label: string;
  type: "checkbox";
  hint?: string;
  defaultChecked?: boolean;
}

export type GlassElicitationField =
  | GlassElicitationTextField
  | GlassElicitationSelectField
  | GlassElicitationCheckboxField;

export interface GlassElicitationFormProps {
  fields: GlassElicitationField[];
  title?: string;
  description?: string;
  submitLabel?: string;
  cancelLabel?: string;
  onSubmit: (values: GlassElicitationValues) => void;
  onCancel?: () => void;
  disabled?: boolean;
  className?: string;
}

function elicitationInitial(fields: GlassElicitationField[]): GlassElicitationValues {
  const values: GlassElicitationValues = {};
  for (const field of fields) {
    if (field.type === "checkbox") values[field.id] = field.defaultChecked ?? false;
    else if (field.type === "select") values[field.id] = field.defaultValue ?? field.options[0]?.value ?? "";
    else values[field.id] = field.defaultValue ?? "";
  }
  return values;
}

/* Mid tool call questions from the agent, answered inline in the thread.
   Text, select, and checkbox fields, required text validated on submit. */
export function GlassElicitationForm({
  fields,
  title = "A few details",
  description,
  submitLabel = "Continue",
  cancelLabel = "Cancel",
  onSubmit,
  onCancel,
  disabled,
  className,
}: GlassElicitationFormProps) {
  const [values, setValues] = useState<GlassElicitationValues>(() => elicitationInitial(fields));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const baseId = useId();

  const setValue = (id: string, value: GlassElicitationValue) => {
    setValues((current) => ({ ...current, [id]: value }));
    setErrors((current) => {
      if (!current[id]) return current;
      const next = { ...current };
      delete next[id];
      return next;
    });
  };

  const submit = () => {
    const nextErrors: Record<string, string> = {};
    for (const field of fields) {
      if (field.type !== "checkbox" && field.required && !String(values[field.id] ?? "").trim()) {
        nextErrors[field.id] = `${field.label} is required`;
      }
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) onSubmit(values);
  };

  return (
    <form
      className={cx("glassri-surface", "glassri-elicit", className)}
      aria-label={title}
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <div className="glassri-elicit__head">
        <span className="glassri-elicit__title">{title}</span>
        {description ? <span className="glassri-elicit__desc">{description}</span> : null}
      </div>
      <div className="glassri-elicit__fields">
        {fields.map((field) => {
          const fieldId = `${baseId}-${field.id}`;
          const error = errors[field.id];
          if (field.type === "checkbox") {
            return (
              <label key={field.id} className="glassri-check-row glassri-elicit__check" htmlFor={fieldId}>
                <span className="glassri-check-row__text">
                  <span className="glassri-check-row__title">{field.label}</span>
                  {field.hint ? <span className="glassri-check-row__desc">{field.hint}</span> : null}
                </span>
                <span className="glassri-check">
                  <input
                    id={fieldId}
                    type="checkbox"
                    checked={Boolean(values[field.id])}
                    disabled={disabled}
                    onChange={(event) => setValue(field.id, event.target.checked)}
                  />
                  <span className="glassri-check__box" aria-hidden="true">
                    <span>✓</span>
                  </span>
                </span>
              </label>
            );
          }
          return (
            <GlassField
              key={field.id}
              label={field.label}
              htmlFor={fieldId}
              hint={field.hint}
              error={error}
              required={field.required}
              id={`${fieldId}-field`}
            >
              {({ describedBy, invalid }) =>
                field.type === "select" ? (
                  <select
                    id={fieldId}
                    className={cx("glassri-select", invalid && "glassri-input--error")}
                    value={String(values[field.id] ?? "")}
                    disabled={disabled}
                    aria-invalid={invalid || undefined}
                    aria-describedby={describedBy}
                    onChange={(event) => setValue(field.id, event.target.value)}
                  >
                    {field.options.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={fieldId}
                    className={cx("glassri-input", invalid && "glassri-input--error")}
                    type="text"
                    value={String(values[field.id] ?? "")}
                    placeholder={field.placeholder}
                    disabled={disabled}
                    aria-invalid={invalid || undefined}
                    aria-describedby={describedBy}
                    onChange={(event) => setValue(field.id, event.target.value)}
                  />
                )
              }
            </GlassField>
          );
        })}
      </div>
      <div className="glassri-elicit__actions">
        <GlassButton variant="gold" size="sm" type="submit" disabled={disabled}>
          {submitLabel}
        </GlassButton>
        {onCancel ? (
          <GlassButton variant="ghost" size="sm" disabled={disabled} onClick={onCancel}>
            {cancelLabel}
          </GlassButton>
        ) : null}
      </div>
    </form>
  );
}

/* Suggestion chips */

export interface GlassSuggestion {
  id?: string;
  label: string;
  /** Sent on select. Defaults to the label. */
  value?: string;
}

export interface GlassSuggestionChipsProps {
  suggestions: Array<string | GlassSuggestion>;
  onSelect: (value: string, suggestion: GlassSuggestion) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

/* Follow up suggestions as a wrapping row of quiet glass chips. */
export function GlassSuggestionChips({
  suggestions,
  onSelect,
  label = "Suggested follow ups",
  disabled,
  className,
}: GlassSuggestionChipsProps) {
  if (suggestions.length === 0) return null;
  return (
    <div className={cx("glassri-suggestions", className)} role="group" aria-label={label}>
      {suggestions.map((entry, index) => {
        const suggestion: GlassSuggestion = typeof entry === "string" ? { label: entry } : entry;
        return (
          <button
            key={suggestion.id ?? `${suggestion.label}-${index}`}
            type="button"
            className="glassri-suggestions__chip"
            disabled={disabled}
            onClick={() => onSelect(suggestion.value ?? suggestion.label, suggestion)}
          >
            <span aria-hidden="true">✦</span>
            {suggestion.label}
          </button>
        );
      })}
    </div>
  );
}

/* Slash commands */

export interface GlassSlashCommand {
  id?: string;
  /** Command name without the slash, for example "summarize". */
  command: string;
  label?: string;
  description?: string;
  icon?: ReactNode;
  /** Argument hint shown at the row end, for example "[topic]". */
  hint?: string;
}

export interface GlassSlashMenuProps {
  commands: GlassSlashCommand[];
  /** Text after the slash. The menu filters commands against it. */
  query?: string;
  activeIndex?: number;
  onActiveChange?: (index: number) => void;
  onSelect: (command: GlassSlashCommand) => void;
  open?: boolean;
  label?: string;
  className?: string;
}

export function filterGlassSlashCommands(
  commands: GlassSlashCommand[],
  query: string,
): GlassSlashCommand[] {
  const needle = query.trim().toLowerCase().replace(/^\//, "");
  if (!needle) return commands;
  return commands.filter(
    (entry) =>
      entry.command.toLowerCase().includes(needle) ||
      (entry.label ?? "").toLowerCase().includes(needle),
  );
}

/* The command list that floats above a composer while a slash token is
   being typed. Filtering lives here, keyboard state lives in
   useGlassSlashCommands or in the parent. */
export function GlassSlashMenu({
  commands,
  query = "",
  activeIndex = 0,
  onActiveChange,
  onSelect,
  open = true,
  label = "Slash commands",
  className,
}: GlassSlashMenuProps) {
  if (!open) return null;
  const filtered = filterGlassSlashCommands(commands, query);
  return (
    <div className={cx("glassri-surface", "glassri-surface--strong", "glassri-slash", className)} role="listbox" aria-label={label}>
      {filtered.length === 0 ? (
        <p className="glassri-slash__empty">No commands match /{query}</p>
      ) : (
        filtered.map((entry, index) => (
          <button
            key={entry.id ?? entry.command}
            type="button"
            role="option"
            aria-selected={index === activeIndex}
            className={cx("glassri-slash__item", index === activeIndex && "glassri-slash__item--active")}
            onMouseEnter={() => onActiveChange?.(index)}
            onMouseDown={(event) => {
              event.preventDefault();
              onSelect(entry);
            }}
          >
            <span className="glassri-slash__icon" aria-hidden="true">
              {entry.icon ?? "/"}
            </span>
            <span className="glassri-slash__text">
              <span className="glassri-slash__command">
                {`/${entry.command}`}
                {entry.label && entry.label !== entry.command ? (
                  <span className="glassri-slash__label">{entry.label}</span>
                ) : null}
              </span>
              {entry.description ? <small>{entry.description}</small> : null}
            </span>
            {entry.hint ? <span className="glassri-slash__hint">{entry.hint}</span> : null}
          </button>
        ))
      )}
    </div>
  );
}

/* Removes the trailing slash token from composer text, keeping any words
   typed before it. "/sum" becomes "", "please /sum" becomes "please ". */
export function glassStripSlashToken(value: string): string {
  return value.replace(/(^|\s)\/[^\s]*$/, "$1");
}

function slashTokenQuery(value: string): string | null {
  const match = value.match(/(?:^|\s)\/([^\s]*)$/);
  return match ? match[1] : null;
}

export interface UseGlassSlashCommandsOptions {
  onSelect?: (command: GlassSlashCommand) => void;
}

export interface UseGlassSlashCommandsResult {
  open: boolean;
  query: string;
  filtered: GlassSlashCommand[];
  activeIndex: number;
  setActiveIndex: (index: number) => void;
  /** Call from the composer onChange with the full text value. */
  handleValueChange: (value: string) => void;
  /** Call from a capture phase key handler. Returns true when handled,
      so the caller can stop the event before Enter submits. */
  handleKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => boolean;
  select: (command?: GlassSlashCommand) => void;
  close: () => void;
}

/* Slash menu state for any composer text. The menu opens when the text
   ends in a slash token, arrows move, Enter or Tab picks, Escape closes
   until the token changes. */
export function useGlassSlashCommands(
  commands: GlassSlashCommand[],
  options: UseGlassSlashCommandsOptions = {},
): UseGlassSlashCommandsResult {
  const [query, setQuery] = useState<string | null>(null);
  const [dismissedQuery, setDismissedQuery] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const onSelectRef = useRef(options.onSelect);
  onSelectRef.current = options.onSelect;

  const filtered = useMemo(
    () => (query === null ? [] : filterGlassSlashCommands(commands, query)),
    [commands, query],
  );
  const open = query !== null && query !== dismissedQuery;

  const handleValueChange = useCallback((value: string) => {
    const next = slashTokenQuery(value);
    setQuery((current) => {
      if (next !== current) setActiveIndex(0);
      return next;
    });
    if (next === null) setDismissedQuery(null);
  }, []);

  const close = useCallback(() => {
    setDismissedQuery(query);
  }, [query]);

  const select = useCallback(
    (command?: GlassSlashCommand) => {
      const picked = command ?? filtered[clamp(activeIndex, 0, Math.max(filtered.length - 1, 0))];
      if (!picked) return;
      setDismissedQuery(query);
      onSelectRef.current?.(picked);
    },
    [activeIndex, filtered, query],
  );

  const handleKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLElement>): boolean => {
      if (!open) return false;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const delta = event.key === "ArrowDown" ? 1 : -1;
        setActiveIndex((current) =>
          filtered.length === 0 ? 0 : (current + delta + filtered.length) % filtered.length,
        );
        return true;
      }
      if ((event.key === "Enter" || event.key === "Tab") && filtered.length > 0) {
        event.preventDefault();
        select();
        return true;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return true;
      }
      return false;
    },
    [close, filtered.length, open, select],
  );

  return {
    open,
    query: query ?? "",
    filtered,
    activeIndex: clamp(activeIndex, 0, Math.max(filtered.length - 1, 0)),
    setActiveIndex,
    handleValueChange,
    handleKeyDown,
    select,
    close,
  };
}

/* Composer: prompt input plus attachments, suggestions, slash menu */

export interface GlassComposerSubmit {
  value: string;
  attachments: GlassAttachment[];
}

export interface GlassComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (payload: GlassComposerSubmit) => void;
  placeholder?: string;
  models?: string[];
  model?: string;
  onModelChange?: (model: string) => void;
  disabled?: boolean;
  /** Follow up suggestions shown above the composer. Selecting one
      sends it through onSuggestion, or fills the prompt when unset. */
  suggestions?: Array<string | GlassSuggestion>;
  onSuggestion?: (value: string, suggestion: GlassSuggestion) => void;
  slashCommands?: GlassSlashCommand[];
  /** Return a string to replace the composer text after a pick.
      Default behavior strips the slash token and keeps prior words. */
  onSlashCommand?: (command: GlassSlashCommand) => string | void;
  enableAttachments?: boolean;
  maxFiles?: number;
  maxFileSize?: number;
  accept?: string[];
  onAttachmentsChange?: (attachments: GlassAttachment[]) => void;
  onAttachmentReject?: (file: File, reason: GlassAttachmentRejectReason) => void;
  attachLabel?: string;
  clearAttachmentsOnSubmit?: boolean;
  className?: string;
}

/* GlassPromptInput composed with attachment chips, drag drop and paste,
   follow up suggestions, and a slash command menu. The slash menu keys
   are caught in the capture phase so Enter picks a command instead of
   sending the prompt. */
export function GlassComposer({
  value,
  onChange,
  onSubmit,
  placeholder,
  models,
  model,
  onModelChange,
  disabled,
  suggestions,
  onSuggestion,
  slashCommands,
  onSlashCommand,
  enableAttachments = true,
  maxFiles,
  maxFileSize,
  accept,
  onAttachmentsChange,
  onAttachmentReject,
  attachLabel = "Attach files",
  clearAttachmentsOnSubmit = true,
  className,
}: GlassComposerProps) {
  const attachmentsState = useGlassAttachments({
    maxFiles,
    maxSize: maxFileSize,
    accept,
    onChange: onAttachmentsChange,
    onReject: onAttachmentReject,
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const slash = useGlassSlashCommands(slashCommands ?? [], {
    onSelect: (command) => {
      const replacement = onSlashCommand?.(command);
      const next = typeof replacement === "string" ? replacement : glassStripSlashToken(value);
      onChange(next);
      slash.handleValueChange(next);
    },
  });

  const slashSync = slash.handleValueChange;
  useEffect(() => {
    slashSync(value);
    // mount only, later edits flow through handleChange
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (next: string) => {
    slash.handleValueChange(next);
    onChange(next);
  };

  const submit = () => {
    onSubmit({ value, attachments: attachmentsState.attachments });
    if (clearAttachmentsOnSubmit) attachmentsState.clear();
  };

  return (
    <div
      className={cx("glassri-composer", attachmentsState.dragging && "glassri-composer--dragging", className)}
      {...(enableAttachments ? attachmentsState.handlers : {})}
      onKeyDownCapture={(event) => {
        if (slashCommands && slashCommands.length > 0 && slash.handleKeyDown(event)) {
          event.stopPropagation();
        }
      }}
    >
      {suggestions && suggestions.length > 0 ? (
        <GlassSuggestionChips
          suggestions={suggestions}
          disabled={disabled}
          onSelect={(picked, suggestion) => {
            if (onSuggestion) onSuggestion(picked, suggestion);
            else handleChange(picked);
          }}
        />
      ) : null}
      <div className="glassri-composer__stage">
        {slashCommands && slashCommands.length > 0 ? (
          <GlassSlashMenu
            commands={slashCommands}
            query={slash.query}
            open={slash.open}
            activeIndex={slash.activeIndex}
            onActiveChange={slash.setActiveIndex}
            onSelect={(command) => slash.select(command)}
            className="glassri-composer__slash"
          />
        ) : null}
        {enableAttachments ? (
          <div className="glassri-composer__attach-row">
            <button
              type="button"
              className="glassri-composer__attach"
              disabled={disabled}
              onClick={() => fileInputRef.current?.click()}
            >
              <span aria-hidden="true">＋</span> {attachLabel}
            </button>
            <span className="glassri-composer__attach-hint">Drop or paste files</span>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={accept?.join(",")}
              className="glassri-visually-hidden"
              aria-label={attachLabel}
              tabIndex={-1}
              onChange={(event) => {
                if (event.target.files) attachmentsState.addFiles(event.target.files);
                event.target.value = "";
              }}
            />
          </div>
        ) : null}
        {enableAttachments && attachmentsState.attachments.length > 0 ? (
          <div className="glassri-composer__chips">
            {attachmentsState.attachments.map((attachment) => (
              <GlassAttachmentChip
                key={attachment.id}
                attachment={attachment}
                onRemove={(picked) => attachmentsState.removeAttachment(picked.id)}
              />
            ))}
          </div>
        ) : null}
        <GlassPromptInput
          value={value}
          onChange={handleChange}
          onSubmit={submit}
          placeholder={placeholder}
          models={models}
          model={model}
          onModelChange={onModelChange}
          disabled={disabled}
        />
        {attachmentsState.dragging ? (
          <span className="glassri-composer__drop" role="status">
            Drop files to attach
          </span>
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Accessible charts plus new chart types                           */
/* ------------------------------------------------------------------ */

export type GlassChartDatum = GlassChartPoint & { tone?: GlassTone };

export interface GlassChartDataTableProps {
  label: string;
  /** Simple label and value rows. */
  data?: GlassChartPoint[];
  /** Generic table shape for multi series charts. Wins over data. */
  columns?: string[];
  rows?: Array<Array<string | number>>;
  formatValue?: (value: number) => string;
  className?: string;
}

/* The data behind a chart as a real table, with row and column headers.
   Screen reader and keyboard users get every value, sighted users get
   exact numbers on demand through the toggle in GlassChartA11y. */
export function GlassChartDataTable({
  label,
  data,
  columns,
  rows,
  formatValue = plainNumber,
  className,
}: GlassChartDataTableProps) {
  const head = columns ?? ["Label", "Value"];
  const body: Array<Array<string | number>> =
    rows ?? (data ?? []).map((point) => [point.label, formatValue(point.value)]);
  return (
    <div className={cx("glassri-table-wrap", "glassri-chart-table", className)}>
      <table className="glassri-table glassri-chart-table__table">
        <caption className="glassri-visually-hidden">{label} data table</caption>
        <thead>
          <tr>
            {head.map((column, index) => (
              <th key={`${column}-${index}`} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) =>
                cellIndex === 0 ? (
                  <th key={cellIndex} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={cellIndex}>{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function chartSummaryText(
  label: string,
  data: GlassChartPoint[],
  formatValue: (value: number) => string,
): string {
  if (data.length === 0) return `${label}: no data.`;
  const values = data.map((point) => point.value);
  const total = values.reduce((sum, value) => sum + value, 0);
  const average = Math.round((total / data.length) * 10) / 10;
  let high = data[0];
  let low = data[0];
  for (const point of data) {
    if (point.value > high.value) high = point;
    if (point.value < low.value) low = point;
  }
  const first = data[0];
  const last = data[data.length - 1];
  const direction =
    data.length < 2 || last.value === first.value
      ? "flat overall"
      : last.value > first.value
        ? "up overall"
        : "down overall";
  return `${label}: ${data.length} points, ${direction} from ${formatValue(first.value)} (${first.label}) to ${formatValue(last.value)} (${last.label}). Highest ${formatValue(high.value)} (${high.label}), lowest ${formatValue(low.value)} (${low.label}), average ${formatValue(average)}.`;
}

export interface GlassChartA11yProps {
  label: string;
  children: ReactNode;
  /** Points behind the chart. Drives the auto summary and the table. */
  data?: GlassChartPoint[];
  columns?: string[];
  rows?: Array<Array<string | number>>;
  /** Written summary. Defaults to one computed from data. */
  summary?: string;
  formatValue?: (value: number) => string;
  defaultView?: "chart" | "table";
  /** Hide the visible summary line, keep it for screen readers. */
  summaryVisuallyHidden?: boolean;
  className?: string;
}

/* Accessible wrapper for any chart, existing ones included. Adds a text
   summary and a Chart / Table toggle. Wrap GlassRevenueChart,
   GlassBarChart, GlassDonutChart, or GlassFunnelChart and pass the same
   data array the chart received. */
export function GlassChartA11y({
  label,
  children,
  data,
  columns,
  rows,
  summary,
  formatValue = plainNumber,
  defaultView = "chart",
  summaryVisuallyHidden,
  className,
}: GlassChartA11yProps) {
  const [view, setView] = useState<"chart" | "table">(defaultView);
  const summaryText = summary ?? (data ? chartSummaryText(label, data, formatValue) : undefined);
  const hasTable = Boolean(rows) || Boolean(data && data.length > 0);
  return (
    <div className={cx("glassri-chart-a11y", className)}>
      <div className="glassri-chart-a11y__head">
        {summaryText ? (
          <p className={cx("glassri-chart-a11y__summary", summaryVisuallyHidden && "glassri-visually-hidden")}>
            {summaryText}
          </p>
        ) : (
          <span />
        )}
        {hasTable ? (
          <span className="glassri-chart-a11y__toggle" role="group" aria-label={`${label} view`}>
            <button
              type="button"
              aria-pressed={view === "chart"}
              onClick={() => setView("chart")}
            >
              Chart
            </button>
            <button
              type="button"
              aria-pressed={view === "table"}
              onClick={() => setView("table")}
            >
              Table
            </button>
          </span>
        ) : null}
      </div>
      <div className="glassri-chart-a11y__chart" hidden={view === "table"}>
        {children}
      </div>
      {hasTable && view === "table" ? (
        <GlassChartDataTable
          label={label}
          data={data}
          columns={columns}
          rows={rows}
          formatValue={formatValue}
        />
      ) : null}
    </div>
  );
}

/* Keyboard crosshair */

export interface UseGlassChartCrosshairOptions {
  initialIndex?: number;
  onActiveChange?: (point: GlassChartPoint, index: number) => void;
}

export interface UseGlassChartCrosshairResult {
  activeIndex: number;
  activePoint: GlassChartPoint | undefined;
  setActiveIndex: (index: number) => void;
  /** Spread on a focusable plot element. Arrows, Home, and End move the
      crosshair, pointer movement snaps to the nearest point. */
  handlers: {
    onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => void;
    onPointerMove: (event: ReactPointerEvent<HTMLElement>) => void;
  };
}

/* Crosshair state shared by line and bar plots. Pointer x maps across
   the element width, so pad the plot element to match the drawing. */
export function useGlassChartCrosshair(
  data: GlassChartPoint[],
  options: UseGlassChartCrosshairOptions = {},
): UseGlassChartCrosshairResult {
  const [activeIndex, setActiveIndexState] = useState(
    clamp(options.initialIndex ?? Math.max(data.length - 1, 0), 0, Math.max(data.length - 1, 0)),
  );
  const onActiveChangeRef = useRef(options.onActiveChange);
  onActiveChangeRef.current = options.onActiveChange;

  const setActiveIndex = useCallback(
    (index: number) => {
      const next = clamp(index, 0, Math.max(data.length - 1, 0));
      setActiveIndexState(next);
      const point = data[next];
      if (point) onActiveChangeRef.current?.(point, next);
    },
    [data],
  );

  const handlers = useMemo(
    () => ({
      onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => {
        if (data.length === 0) return;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") {
          event.preventDefault();
          setActiveIndex(activeIndex + 1);
        } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
          event.preventDefault();
          setActiveIndex(activeIndex - 1);
        } else if (event.key === "Home") {
          event.preventDefault();
          setActiveIndex(0);
        } else if (event.key === "End") {
          event.preventDefault();
          setActiveIndex(data.length - 1);
        } else if (event.key === "PageUp") {
          event.preventDefault();
          setActiveIndex(activeIndex + 5);
        } else if (event.key === "PageDown") {
          event.preventDefault();
          setActiveIndex(activeIndex - 5);
        }
      },
      onPointerMove: (event: ReactPointerEvent<HTMLElement>) => {
        if (data.length === 0) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (rect.width === 0) return;
        const fraction = clamp((event.clientX - rect.left) / rect.width, 0, 1);
        setActiveIndex(Math.round(fraction * (data.length - 1)));
      },
    }),
    [activeIndex, data.length, setActiveIndex],
  );

  return {
    activeIndex: clamp(activeIndex, 0, Math.max(data.length - 1, 0)),
    activePoint: data[clamp(activeIndex, 0, Math.max(data.length - 1, 0))],
    setActiveIndex,
    handlers,
  };
}

export interface GlassChartCrosshairProps {
  data: GlassChartDatum[];
  variant?: "line" | "bar";
  label?: string;
  formatValue?: (value: number) => string;
  tone?: GlassTone;
  initialIndex?: number;
  onActiveChange?: (point: GlassChartPoint, index: number) => void;
  showDataTable?: boolean;
  className?: string;
}

/* Line or bar plot with a keyboard crosshair. The plot is one tab stop
   with slider semantics: arrow keys move point to point and the value
   is announced, pointer movement snaps to the nearest point. */
export function GlassChartCrosshair({
  data,
  variant = "line",
  label = "Chart",
  formatValue = plainNumber,
  tone = "champagne",
  initialIndex,
  onActiveChange,
  showDataTable,
  className,
}: GlassChartCrosshairProps) {
  const crosshair = useGlassChartCrosshair(data, { initialIndex, onActiveChange });
  const width = 640;
  const height = 260;
  const pad = { top: 24, right: 20, bottom: 36, left: 20 };
  const max = Math.max(...data.map((point) => point.value), 1) * 1.12;
  const x = (index: number) =>
    pad.left + (index * (width - pad.left - pad.right)) / Math.max(data.length - 1, 1);
  const y = (value: number) => pad.top + (1 - value / max) * (height - pad.top - pad.bottom);
  const line = data
    .map((point, index) => `${index === 0 ? "M" : "L"}${x(index).toFixed(1)},${y(point.value).toFixed(1)}`)
    .join(" ");
  const area =
    data.length > 0
      ? `${line} L${x(data.length - 1).toFixed(1)},${height - pad.bottom} L${x(0).toFixed(1)},${height - pad.bottom} Z`
      : "";
  const active = crosshair.activePoint;
  const activeIndex = crosshair.activeIndex;
  const barWidth = Math.min(52, ((width - pad.left - pad.right) / Math.max(data.length, 1)) * 0.62);
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  const plot = (
    <figure className={cx("glassri-chart", "glassri-crosshair", className)}>
      <div
        className="glassri-crosshair__plot"
        tabIndex={0}
        role="slider"
        aria-label={`${label}. Use arrow keys to move between points.`}
        aria-valuemin={0}
        aria-valuemax={Math.max(data.length - 1, 0)}
        aria-valuenow={activeIndex}
        aria-valuetext={active ? `${active.label}: ${formatValue(active.value)}` : "No data"}
        aria-orientation="horizontal"
        {...crosshair.handlers}
      >
        <svg viewBox={`0 0 ${width} ${height}`} className="glassri-crosshair__svg" aria-hidden="true">
          <defs>
            <linearGradient id={`glassri-crosshair-fill-${gradientId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={`rgba(${TONE_RGB[tone]}, 0.42)`} />
              <stop offset="100%" stopColor={`rgba(${TONE_RGB[tone]}, 0.02)`} />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75, 1].map((fraction) => (
            <line
              key={fraction}
              x1={pad.left}
              x2={width - pad.right}
              y1={y(max * fraction)}
              y2={y(max * fraction)}
              className="glassri-crosshair__grid"
            />
          ))}
          {variant === "line" && data.length > 0 ? (
            <>
              <path d={area} fill={`url(#glassri-crosshair-fill-${gradientId})`} className="glassri-crosshair__area" />
              <path d={line} className="glassri-crosshair__line" stroke={TONE_HEX[tone]} />
            </>
          ) : null}
          {variant === "bar"
            ? data.map((point, index) => (
                <rect
                  key={`${point.label}-${index}`}
                  x={x(index) - barWidth / 2}
                  y={y(point.value)}
                  width={barWidth}
                  height={Math.max(height - pad.bottom - y(point.value), 2)}
                  rx={8}
                  className={cx("glassri-crosshair__bar", index === activeIndex && "glassri-crosshair__bar--active")}
                  fill={TONE_HEX[point.tone ?? tone]}
                />
              ))
            : null}
          {active ? (
            <>
              <line
                x1={x(activeIndex)}
                x2={x(activeIndex)}
                y1={pad.top}
                y2={height - pad.bottom}
                className="glassri-crosshair__rule"
              />
              <circle
                cx={x(activeIndex)}
                cy={y(active.value)}
                r={7}
                className="glassri-crosshair__dot"
                stroke={TONE_HEX[tone]}
              />
            </>
          ) : null}
          {data.map((point, index) => (
            <text
              key={`${point.label}-${index}`}
              x={x(index)}
              y={height - 12}
              textAnchor="middle"
              className={cx("glassri-chart__axis", index === activeIndex && "glassri-crosshair__axis--active")}
            >
              {point.label}
            </text>
          ))}
        </svg>
        {active ? (
          <span
            className="glassri-chart__tooltip glassri-crosshair__tooltip"
            style={{
              left: `clamp(52px, ${(x(activeIndex) / width) * 100}%, calc(100% - 52px))`,
              top: `${(y(active.value) / height) * 100}%`,
            }}
            aria-hidden="true"
          >
            {active.label} · {formatValue(active.value)}
          </span>
        ) : null}
      </div>
      <span className="glassri-visually-hidden">{chartSummaryText(label, data, formatValue)}</span>
    </figure>
  );

  if (!showDataTable) return plot;
  return (
    <GlassChartA11y label={label} data={data} formatValue={formatValue}>
      {plot}
    </GlassChartA11y>
  );
}

/* Heatmap */

export interface GlassHeatmapRow {
  label: string;
  values: number[];
}

export interface GlassHeatmapProps {
  rows: GlassHeatmapRow[];
  columns: string[];
  label?: string;
  formatValue?: (value: number) => string;
  min?: number;
  max?: number;
  tone?: GlassTone;
  showValues?: boolean;
  showDataTable?: boolean;
  className?: string;
}

/* Intensity grid with keyboard cell focus. One tab stop, arrow keys move
   cell to cell, each cell announces row, column, and value, and a
   readout line mirrors the focused or hovered cell. */
export function GlassHeatmap({
  rows,
  columns,
  label = "Heatmap",
  formatValue = plainNumber,
  min,
  max,
  tone = "champagne",
  showValues = true,
  showDataTable,
  className,
}: GlassHeatmapProps) {
  const allValues = rows.flatMap((row) => row.values);
  const low = min ?? Math.min(...allValues, 0);
  const high = max ?? Math.max(...allValues, 1);
  const span = Math.max(high - low, 1);
  const [active, setActive] = useState<{ row: number; col: number }>({ row: 0, col: 0 });
  const cellRefs = useRef<Array<Array<HTMLButtonElement | null>>>([]);

  const focusCell = (row: number, col: number) => {
    const nextRow = clamp(row, 0, Math.max(rows.length - 1, 0));
    const nextCol = clamp(col, 0, Math.max(columns.length - 1, 0));
    setActive({ row: nextRow, col: nextCol });
    cellRefs.current[nextRow]?.[nextCol]?.focus();
  };

  const onCellKeyDown = (row: number, col: number) => (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      focusCell(row, col + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusCell(row, col - 1);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      focusCell(row + 1, col);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      focusCell(row - 1, col);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusCell(row, 0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusCell(row, columns.length - 1);
    }
  };

  const activeRow = rows[active.row];
  const activeValue = activeRow?.values[active.col];

  const chart = (
    <figure className={cx("glassri-chart", "glassri-heatmap", className)} aria-label={label}>
      <div
        className="glassri-heatmap__grid"
        role="grid"
        aria-label={`${label}. Use arrow keys to move between cells.`}
        style={{ gridTemplateColumns: `minmax(64px, auto) repeat(${columns.length}, minmax(34px, 1fr))` }}
      >
        <span className="glassri-heatmap__corner" aria-hidden="true" />
        {columns.map((column) => (
          <span key={column} className="glassri-heatmap__col-label" role="columnheader">
            {column}
          </span>
        ))}
        {rows.map((row, rowIndex) => (
          <Fragment key={row.label}>
            <span className="glassri-heatmap__row-label" role="rowheader">
              {row.label}
            </span>
            {columns.map((column, colIndex) => {
              const value = row.values[colIndex] ?? 0;
              const intensity = clamp((value - low) / span, 0, 1);
              const isActive = active.row === rowIndex && active.col === colIndex;
              return (
                <button
                  key={`${row.label}-${column}`}
                  type="button"
                  role="gridcell"
                  ref={(node) => {
                    if (!cellRefs.current[rowIndex]) cellRefs.current[rowIndex] = [];
                    cellRefs.current[rowIndex][colIndex] = node;
                  }}
                  tabIndex={isActive ? 0 : -1}
                  className={cx("glassri-heatmap__cell", intensity > 0.62 && "glassri-heatmap__cell--strong")}
                  style={{ background: `rgba(${TONE_RGB[tone]}, ${(0.07 + intensity * 0.85).toFixed(3)})` }}
                  title={`${row.label}, ${column}: ${formatValue(value)}`}
                  aria-label={`${row.label}, ${column}: ${formatValue(value)}`}
                  onFocus={() => setActive({ row: rowIndex, col: colIndex })}
                  onMouseEnter={() => setActive({ row: rowIndex, col: colIndex })}
                  onKeyDown={onCellKeyDown(rowIndex, colIndex)}
                >
                  {showValues ? formatValue(value) : null}
                </button>
              );
            })}
          </Fragment>
        ))}
      </div>
      <div className="glassri-heatmap__foot">
        <span className="glassri-heatmap__readout" role="status">
          {activeRow && activeValue !== undefined
            ? `${activeRow.label} · ${columns[active.col]} · ${formatValue(activeValue)}`
            : ""}
        </span>
        <span className="glassri-heatmap__scale" aria-hidden="true">
          Less
          {[0.12, 0.35, 0.58, 0.8, 1].map((step) => (
            <span
              key={step}
              className="glassri-heatmap__swatch"
              style={{ background: `rgba(${TONE_RGB[tone]}, ${(0.07 + step * 0.85).toFixed(3)})` }}
            />
          ))}
          More
        </span>
      </div>
    </figure>
  );

  if (!showDataTable) return chart;
  return (
    <GlassChartA11y
      label={label}
      columns={[label, ...columns]}
      rows={rows.map((row) => [row.label, ...row.values.map((value) => formatValue(value))])}
      summary={`${label}: ${rows.length} rows by ${columns.length} columns, values from ${formatValue(low)} to ${formatValue(high)}.`}
    >
      {chart}
    </GlassChartA11y>
  );
}

/* Radar chart */

export interface GlassRadarSeries {
  label: string;
  values: number[];
  tone?: GlassTone;
}

export interface GlassRadarChartProps {
  axes: string[];
  series: GlassRadarSeries[];
  label?: string;
  max?: number;
  formatValue?: (value: number) => string;
  showDataTable?: boolean;
  className?: string;
}

/* Multi series radar. Each series is a filled polygon over shared axes,
   with a legend and an optional data table. */
export function GlassRadarChart({
  axes,
  series,
  label = "Radar chart",
  max,
  formatValue = plainNumber,
  showDataTable,
  className,
}: GlassRadarChartProps) {
  const size = 340;
  const center = size / 2;
  const radius = 118;
  const top = max ?? Math.max(...series.flatMap((entry) => entry.values), 1);
  const pointAt = (axisIndex: number, fraction: number) => {
    const angle = (axisIndex / Math.max(axes.length, 1)) * Math.PI * 2 - Math.PI / 2;
    return {
      x: center + Math.cos(angle) * radius * fraction,
      y: center + Math.sin(angle) * radius * fraction,
    };
  };
  const polygon = (values: number[]) =>
    axes
      .map((_, axisIndex) => {
        const point = pointAt(axisIndex, clamp((values[axisIndex] ?? 0) / top, 0, 1));
        return `${point.x.toFixed(1)},${point.y.toFixed(1)}`;
      })
      .join(" ");
  const summary = `${label}: ${series
    .map(
      (entry) =>
        `${entry.label} (${axes.map((axis, index) => `${axis} ${formatValue(entry.values[index] ?? 0)}`).join(", ")})`,
    )
    .join("; ")}. Scale 0 to ${formatValue(top)}.`;

  const chart = (
    <figure className={cx("glassri-chart", "glassri-radar", className)} role="img" aria-label={summary}>
      <svg viewBox={`0 0 ${size} ${size}`} className="glassri-radar__svg" aria-hidden="true">
        {[0.25, 0.5, 0.75, 1].map((fraction) => (
          <polygon
            key={fraction}
            points={axes
              .map((_, axisIndex) => {
                const point = pointAt(axisIndex, fraction);
                return `${point.x.toFixed(1)},${point.y.toFixed(1)}`;
              })
              .join(" ")}
            className="glassri-radar__ring"
          />
        ))}
        {axes.map((axis, axisIndex) => {
          const edge = pointAt(axisIndex, 1);
          const labelPoint = pointAt(axisIndex, 1.18);
          return (
            <g key={axis}>
              <line x1={center} y1={center} x2={edge.x} y2={edge.y} className="glassri-radar__spoke" />
              <text x={labelPoint.x} y={labelPoint.y} textAnchor="middle" dominantBaseline="middle" className="glassri-chart__axis">
                {axis}
              </text>
            </g>
          );
        })}
        {series.map((entry, seriesIndex) => {
          const tone = entry.tone ?? (["champagne", "sapphire", "emerald", "amethyst", "rose"] as GlassTone[])[seriesIndex % 5];
          return (
            <g key={entry.label}>
              <polygon
                points={polygon(entry.values)}
                className="glassri-radar__series"
                fill={`rgba(${TONE_RGB[tone]}, 0.22)`}
                stroke={TONE_HEX[tone]}
              />
              {axes.map((axis, axisIndex) => {
                const point = pointAt(axisIndex, clamp((entry.values[axisIndex] ?? 0) / top, 0, 1));
                return (
                  <circle key={axis} cx={point.x} cy={point.y} r={3.5} fill={TONE_HEX[tone]}>
                    <title>{`${entry.label}, ${axis}: ${formatValue(entry.values[axisIndex] ?? 0)}`}</title>
                  </circle>
                );
              })}
            </g>
          );
        })}
      </svg>
      <ul className="glassri-radar__legend">
        {series.map((entry, seriesIndex) => {
          const tone = entry.tone ?? (["champagne", "sapphire", "emerald", "amethyst", "rose"] as GlassTone[])[seriesIndex % 5];
          return (
            <li key={entry.label}>
              <span className="glassri-radar__dot" style={{ background: TONE_HEX[tone] }} aria-hidden="true" />
              {entry.label}
            </li>
          );
        })}
      </ul>
    </figure>
  );

  if (!showDataTable) return chart;
  return (
    <GlassChartA11y
      label={label}
      summary={summary}
      columns={["Axis", ...series.map((entry) => entry.label)]}
      rows={axes.map((axis, axisIndex) => [
        axis,
        ...series.map((entry) => formatValue(entry.values[axisIndex] ?? 0)),
      ])}
    >
      {chart}
    </GlassChartA11y>
  );
}

/* Live line */

export interface GlassLiveLineProps {
  /** Points appended by the parent as data streams in. */
  points: Array<number | GlassChartPoint>;
  label?: string;
  formatValue?: (value: number) => string;
  /** Keep only the newest points in view. Defaults to 48. */
  maxPoints?: number;
  tone?: GlassTone;
  paused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  showDataTable?: boolean;
  className?: string;
}

/* Streaming line. The parent appends points, the line follows. Hover or
   keyboard focus pauses the view on a frozen snapshot so a value can be
   read, leaving resumes and catches up. Reduced motion renders each
   append instantly with no draw transition. */
export function GlassLiveLine({
  points,
  label = "Live data",
  formatValue = plainNumber,
  maxPoints = 48,
  tone = "champagne",
  paused,
  onPausedChange,
  showDataTable,
  className,
}: GlassLiveLineProps) {
  const reducedMotion = useReducedMotion();
  const normalized: GlassChartPoint[] = points.map((point, index) =>
    typeof point === "number" ? { label: String(index + 1), value: point } : point,
  );
  const windowed = normalized.slice(-maxPoints);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [manualPaused, setManualPaused] = useState(false);
  const [frozen, setFrozen] = useState<GlassChartPoint[] | null>(null);
  const isPaused = paused ?? (hoverPaused || focusPaused || manualPaused);

  useEffect(() => {
    if (isPaused) {
      setFrozen((current) => current ?? windowed);
    } else {
      setFrozen(null);
    }
    // windowed identity changes per render, freeze only on pause change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPaused]);

  const shown = isPaused && frozen ? frozen : windowed;
  const latest = shown[shown.length - 1];
  const width = 640;
  const height = 220;
  const pad = { top: 22, right: 20, bottom: 28, left: 20 };
  const values = shown.map((point) => point.value);
  const high = Math.max(...values, 1);
  const low = Math.min(...values, 0);
  const span = Math.max(high - low, 1);
  const x = (index: number) =>
    pad.left + (index * (width - pad.left - pad.right)) / Math.max(shown.length - 1, 1);
  const y = (value: number) =>
    pad.top + (1 - (value - low) / span) * (height - pad.top - pad.bottom);
  const line = shown
    .map((point, index) => `${index === 0 ? "M" : "L"}${x(index).toFixed(1)},${y(point.value).toFixed(1)}`)
    .join(" ");
  const area =
    shown.length > 0
      ? `${line} L${x(shown.length - 1).toFixed(1)},${height - pad.bottom} L${x(0).toFixed(1)},${height - pad.bottom} Z`
      : "";
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  const toggleManual = () => {
    if (paused !== undefined) {
      onPausedChange?.(!paused);
      return;
    }
    if (isPaused) {
      setManualPaused(false);
      setHoverPaused(false);
      setFocusPaused(false);
      onPausedChange?.(false);
    } else {
      setManualPaused(true);
      onPausedChange?.(true);
    }
  };

  const chart = (
    <figure
      className={cx("glassri-chart", "glassri-liveline", isPaused && "glassri-liveline--paused", className)}
      role="img"
      aria-label={`${label}: ${shown.length} points shown, latest ${latest ? formatValue(latest.value) : "none"}${isPaused ? ", paused" : ", streaming"}.`}
      tabIndex={0}
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocus={() => setFocusPaused(true)}
      onBlur={() => setFocusPaused(false)}
    >
      <div className="glassri-liveline__head">
        <span className="glassri-liveline__latest">
          {latest ? formatValue(latest.value) : "No data yet"}
          <small>{label}</small>
        </span>
        <span className="glassri-liveline__state" role="status">
          <span className={cx("glassri-liveline__pulse", isPaused && "glassri-liveline__pulse--paused")} aria-hidden="true" />
          {isPaused ? "Paused" : "Live"}
        </span>
        <button
          type="button"
          className="glassri-liveline__toggle"
          aria-pressed={isPaused}
          onClick={toggleManual}
        >
          {isPaused ? "Resume" : "Pause"}
        </button>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="glassri-liveline__svg" aria-hidden="true">
        <defs>
          <linearGradient id={`glassri-liveline-fill-${gradientId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={`rgba(${TONE_RGB[tone]}, 0.4)`} />
            <stop offset="100%" stopColor={`rgba(${TONE_RGB[tone]}, 0.02)`} />
          </linearGradient>
        </defs>
        {shown.length > 0 ? (
          <>
            <path d={area} fill={`url(#glassri-liveline-fill-${gradientId})`} className="glassri-liveline__area" />
            <path
              d={line}
              className={cx("glassri-liveline__line", reducedMotion && "glassri-liveline__line--instant")}
              stroke={TONE_HEX[tone]}
            />
            {latest ? (
              <circle
                cx={x(shown.length - 1)}
                cy={y(latest.value)}
                r={6}
                className={cx("glassri-liveline__dot", !isPaused && !reducedMotion && "glassri-liveline__dot--pulse")}
                stroke={TONE_HEX[tone]}
              />
            ) : null}
          </>
        ) : null}
        <text x={pad.left} y={height - 8} className="glassri-chart__axis">
          {shown[0]?.label ?? ""}
        </text>
        <text x={width - pad.right} y={height - 8} textAnchor="end" className="glassri-chart__axis">
          {latest?.label ?? ""}
        </text>
      </svg>
    </figure>
  );

  if (!showDataTable) return chart;
  return (
    <GlassChartA11y label={label} data={shown} formatValue={formatValue}>
      {chart}
    </GlassChartA11y>
  );
}

/* Gauge */

export interface GlassGaugeThreshold {
  /** Zone runs from the previous threshold value up to this value. */
  value: number;
  tone?: GlassTone;
  label?: string;
}

export interface GlassGaugeProps {
  value: number;
  min?: number;
  max?: number;
  label?: string;
  unit?: string;
  formatValue?: (value: number) => string;
  /** Colored zones on the outer ring, ascending by value. */
  thresholds?: GlassGaugeThreshold[];
  /** Tick count across the arc. Defaults to 9. */
  ticks?: number;
  tone?: GlassTone;
  showDataTable?: boolean;
  className?: string;
}

/* Semicircle arc gauge. Threshold zones sit on a thin outer ring, the
   value fills a thicker inner arc, ticks and min and max labels frame
   the reading, and the center carries the number. */
export function GlassGauge({
  value,
  min = 0,
  max = 100,
  label = "Gauge",
  unit,
  formatValue = plainNumber,
  thresholds,
  ticks = 9,
  tone = "champagne",
  showDataTable,
  className,
}: GlassGaugeProps) {
  const width = 320;
  const height = 196;
  const centerX = width / 2;
  const centerY = 168;
  const span = Math.max(max - min, 1);
  const fraction = clamp((value - min) / span, 0, 1);
  const angleFor = (amount: number) => Math.PI - clamp((amount - min) / span, 0, 1) * Math.PI;
  const polar = (amount: number, radius: number) => {
    const angle = angleFor(amount);
    return { x: centerX + Math.cos(angle) * radius, y: centerY - Math.sin(angle) * radius };
  };
  const arcPath = (from: number, to: number, radius: number) => {
    const start = polar(from, radius);
    const end = polar(to, radius);
    const largeArc = Math.abs(angleFor(from) - angleFor(to)) > Math.PI ? 1 : 0;
    return `M${start.x.toFixed(1)},${start.y.toFixed(1)} A${radius},${radius} 0 ${largeArc} 1 ${end.x.toFixed(1)},${end.y.toFixed(1)}`;
  };
  const zones = (thresholds ?? []).slice().sort((a, b) => a.value - b.value);
  const currentZone = zones.find((zone) => value <= zone.value) ?? zones[zones.length - 1];
  const valueTone = currentZone?.tone ?? tone;
  const zoneText = currentZone?.label ? `, ${currentZone.label} zone` : "";
  const summary = `${label}: ${formatValue(value)}${unit ? ` ${unit}` : ""} of ${formatValue(max)}${zoneText}.`;

  const chart = (
    <figure className={cx("glassri-chart", "glassri-gauge", className)} role="img" aria-label={summary}>
      <svg viewBox={`0 0 ${width} ${height}`} className="glassri-gauge__svg" aria-hidden="true">
        <path d={arcPath(min, max, 128)} className="glassri-gauge__track" />
        {zones.map((zone, index) => {
          const from = index === 0 ? min : zones[index - 1].value;
          const to = clamp(zone.value, min, max);
          if (to <= from) return null;
          return (
            <path
              key={`${zone.value}-${index}`}
              d={arcPath(from, to, 142)}
              className="glassri-gauge__zone"
              stroke={TONE_HEX[zone.tone ?? tone]}
            />
          );
        })}
        {fraction > 0 ? (
          <path
            d={arcPath(min, min + fraction * span, 128)}
            className="glassri-gauge__value-arc"
            stroke={TONE_HEX[valueTone]}
          />
        ) : null}
        {Array.from({ length: Math.max(ticks, 2) }, (_, index) => {
          const amount = min + (index / (Math.max(ticks, 2) - 1)) * span;
          const inner = polar(amount, 112);
          const outer = polar(amount, 120);
          return (
            <line
              key={index}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              className="glassri-gauge__tick"
            />
          );
        })}
        <text x={polar(min, 128).x} y={centerY + 22} textAnchor="middle" className="glassri-chart__axis">
          {formatValue(min)}
        </text>
        <text x={polar(max, 128).x} y={centerY + 22} textAnchor="middle" className="glassri-chart__axis">
          {formatValue(max)}
        </text>
      </svg>
      <span className="glassri-gauge__center" aria-hidden="true">
        <strong>
          {formatValue(value)}
          {unit ? <small>{unit}</small> : null}
        </strong>
        <span>{currentZone?.label ?? label}</span>
      </span>
    </figure>
  );

  if (!showDataTable) return chart;
  return (
    <GlassChartA11y
      label={label}
      summary={summary}
      columns={["Reading", "Value"]}
      rows={[
        [label, `${formatValue(value)}${unit ? ` ${unit}` : ""}`],
        ["Minimum", formatValue(min)],
        ["Maximum", formatValue(max)],
        ...zones.map((zone) => [zone.label ?? "Zone", `up to ${formatValue(zone.value)}`]),
      ]}
    >
      {chart}
    </GlassChartA11y>
  );
}

/* ------------------------------------------------------------------ */
/* 7. Form depth                                                       */
/* ------------------------------------------------------------------ */

export type GlassFieldState = "error" | "success" | "warning";

/* Validation state classes, ready to apply to existing inputs:
   glassri-input--error, glassri-input--success, glassri-input--warning
   pair with aria-invalid on the control. The same states exist on the
   field wrapper as glassri-field--error and friends, and on textareas
   and selects through glassri-textarea--error / glassri-select--error. */
export function glassFieldStateClass(state: GlassFieldState | undefined): string | undefined {
  return state ? `glassri-input--${state}` : undefined;
}

export interface GlassFieldRenderProps {
  id: string;
  describedBy: string | undefined;
  invalid: boolean;
  state: GlassFieldState | undefined;
}

export interface GlassFieldProps {
  label?: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  success?: string;
  warning?: string;
  required?: boolean;
  /** Base id for hint and message wiring. Generated when unset. */
  id?: string;
  children: ReactNode | ((props: GlassFieldRenderProps) => ReactNode);
  className?: string;
}

/* Label, hint, and validation messages around any control, existing
   inputs included. Children can be a render function receiving the id,
   describedBy, and invalid flag to spread on the control. Error wins
   over warning, warning wins over success, success wins over hint. */
export function GlassField({
  label,
  htmlFor,
  hint,
  error,
  success,
  warning,
  required,
  id,
  children,
  className,
}: GlassFieldProps) {
  const autoId = useId();
  const baseId = id ?? autoId;
  const state: GlassFieldState | undefined = error
    ? "error"
    : warning
      ? "warning"
      : success
        ? "success"
        : undefined;
  const message = error ?? warning ?? success ?? hint;
  const messageId = message ? `${baseId}-message` : undefined;
  const renderProps: GlassFieldRenderProps = {
    id: htmlFor ?? baseId,
    describedBy: messageId,
    invalid: Boolean(error),
    state,
  };
  return (
    <div className={cx("glassri-field", state && `glassri-field--${state}`, className)}>
      {label ? (
        htmlFor ? (
          <label className="glassri-field__label" htmlFor={htmlFor}>
            {label}
            {required ? (
              <>
                <span className="glassri-field__required" aria-hidden="true">
                  *
                </span>
                <span className="glassri-visually-hidden">(required)</span>
              </>
            ) : null}
          </label>
        ) : (
          <span className="glassri-field__label">
            {label}
            {required ? (
              <>
                <span className="glassri-field__required" aria-hidden="true">
                  *
                </span>
                <span className="glassri-visually-hidden">(required)</span>
              </>
            ) : null}
          </span>
        )
      ) : null}
      {typeof children === "function" ? children(renderProps) : children}
      {message ? (
        <span
          className={cx(
            state === "error"
              ? "glassri-field__error"
              : state === "success"
                ? "glassri-field__success"
                : state === "warning"
                  ? "glassri-field__warning"
                  : "glassri-field__hint",
          )}
          id={messageId}
          role={state === "error" ? "alert" : undefined}
        >
          {state === "success" ? <span aria-hidden="true">✓ </span> : null}
          {message}
        </span>
      ) : null}
    </div>
  );
}

/* Number field */

export interface GlassNumberFieldProps {
  value?: number | null;
  defaultValue?: number | null;
  onChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  hint?: string;
  error?: string;
  success?: string;
  warning?: string;
  required?: boolean;
  placeholder?: string;
  prefix?: string;
  suffix?: string;
  disabled?: boolean;
  id?: string;
  name?: string;
  /** Display format when the field is not being edited. */
  format?: (value: number) => string;
  className?: string;
}

function stepDecimals(step: number): number {
  const text = String(step);
  return text.includes(".") ? text.split(".")[1].length : 0;
}

function roundToStep(value: number, step: number): number {
  const decimals = Math.max(stepDecimals(step), 0);
  return Number(value.toFixed(Math.min(decimals + 2, 10)));
}

/* Numeric entry with steppers. Arrow keys step, Shift arrows step by
   ten, PageUp and PageDown step by ten, Home and End jump to min and
   max. Typing stays free, the value clamps and formats on blur. */
export function GlassNumberField({
  value,
  defaultValue,
  onChange,
  min,
  max,
  step = 1,
  label,
  hint,
  error,
  success,
  warning,
  required,
  placeholder,
  prefix,
  suffix,
  disabled,
  id,
  name,
  format,
  className,
}: GlassNumberFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [inner, setInner] = useState<number | null>(defaultValue ?? null);
  const current = value !== undefined ? value : inner;
  const [text, setText] = useState<string | null>(null);
  const decimals = stepDecimals(step);
  const displayFormat =
    format ??
    ((amount: number) =>
      amount.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: Math.max(decimals, 2),
      }));
  const shown = text ?? (current === null ? "" : displayFormat(current));

  const commit = (next: number | null) => {
    const clamped =
      next === null
        ? null
        : roundToStep(clamp(next, min ?? Number.NEGATIVE_INFINITY, max ?? Number.POSITIVE_INFINITY), step);
    setInner(clamped);
    onChange?.(clamped);
    return clamped;
  };

  const stepBy = (multiplier: number) => {
    if (disabled) return;
    const base = current ?? min ?? 0;
    commit(base + step * multiplier);
    setText(null);
  };

  const parse = (raw: string): number | null => {
    const cleaned = raw.replace(/[^0-9.\-]/g, "");
    if (!cleaned || cleaned === "-" || cleaned === "." || cleaned === "-.") return null;
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : null;
  };

  return (
    <GlassField
      label={label}
      htmlFor={inputId}
      hint={hint}
      error={error}
      success={success}
      warning={warning}
      required={required}
      id={`${inputId}-field`}
      className={className}
    >
      {({ describedBy, invalid, state }) => (
        <div
          className={cx(
            "glassri-number",
            state && `glassri-number--${state}`,
            disabled && "glassri-number--disabled",
          )}
        >
          <button
            type="button"
            className="glassri-number__step"
            aria-label={label ? `Decrease ${label}` : "Decrease"}
            disabled={disabled || (min !== undefined && current !== null && current <= min)}
            tabIndex={-1}
            onClick={() => stepBy(-1)}
          >
            −
          </button>
          {prefix ? (
            <span className="glassri-number__affix" aria-hidden="true">
              {prefix}
            </span>
          ) : null}
          <input
            id={inputId}
            name={name}
            className="glassri-number__input"
            type="text"
            inputMode="decimal"
            role="spinbutton"
            aria-label={label}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={current ?? undefined}
            aria-valuetext={current === null ? undefined : displayFormat(current)}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            placeholder={placeholder}
            disabled={disabled}
            value={shown}
            onChange={(event) => {
              setText(event.target.value);
              const parsed = parse(event.target.value);
              setInner(parsed);
              onChange?.(parsed);
            }}
            onBlur={() => {
              commit(parse(shown));
              setText(null);
            }}
            onFocus={(event) => event.target.select()}
            onKeyDown={(event) => {
              if (event.key === "ArrowUp") {
                event.preventDefault();
                stepBy(event.shiftKey ? 10 : 1);
              } else if (event.key === "ArrowDown") {
                event.preventDefault();
                stepBy(event.shiftKey ? -10 : -1);
              } else if (event.key === "PageUp") {
                event.preventDefault();
                stepBy(10);
              } else if (event.key === "PageDown") {
                event.preventDefault();
                stepBy(-10);
              } else if (event.key === "Home" && min !== undefined) {
                event.preventDefault();
                commit(min);
                setText(null);
              } else if (event.key === "End" && max !== undefined) {
                event.preventDefault();
                commit(max);
                setText(null);
              }
            }}
          />
          {suffix ? (
            <span className="glassri-number__affix" aria-hidden="true">
              {suffix}
            </span>
          ) : null}
          <button
            type="button"
            className="glassri-number__step"
            aria-label={label ? `Increase ${label}` : "Increase"}
            disabled={disabled || (max !== undefined && current !== null && current >= max)}
            tabIndex={-1}
            onClick={() => stepBy(1)}
          >
            +
          </button>
        </div>
      )}
    </GlassField>
  );
}

/* One time code field with lensing cells */

export interface GlassOtpFieldProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  label?: string;
  hint?: string;
  error?: string;
  success?: string;
  /** Digits only by default. Set false for alphanumeric codes. */
  numeric?: boolean;
  masked?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  className?: string;
}

/* Code entry cells that swell into a lens on focus. Paste fills the
   whole code from any cell, typing auto advances, backspace retreats
   and clears, arrows move. Distinct from the plainer GlassOTP. */
export function GlassOtpField({
  length = 6,
  value,
  onChange,
  onComplete,
  label = "Verification code",
  hint,
  error,
  success,
  numeric = true,
  masked,
  disabled,
  autoFocus,
  className,
}: GlassOtpFieldProps) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const [focused, setFocused] = useState<number | null>(null);
  const clean = useCallback(
    (raw: string) => (numeric ? raw.replace(/\D/g, "") : raw.replace(/[^a-zA-Z0-9]/g, "")),
    [numeric],
  );
  const cells = Array.from({ length }, (_, index) => value[index] ?? "");

  const emit = (next: string) => {
    const trimmed = next.slice(0, length);
    onChange(trimmed);
    if (trimmed.length === length) onComplete?.(trimmed);
  };

  const fillFrom = (start: number, raw: string) => {
    const incoming = clean(raw);
    if (!incoming) return;
    const next = cells.slice();
    for (let offset = 0; offset < incoming.length && start + offset < length; offset += 1) {
      next[start + offset] = incoming[offset];
    }
    emit(next.join("").replace(/\s/g, ""));
    const focusIndex = Math.min(start + incoming.length, length - 1);
    refs.current[focusIndex]?.focus();
    refs.current[focusIndex]?.select();
  };

  const handleChange = (index: number) => (event: ReactChangeEvent<HTMLInputElement>) => {
    const raw = clean(event.target.value);
    if (raw.length > 1) {
      fillFrom(index, raw);
      return;
    }
    const next = cells.slice();
    next[index] = raw;
    emit(next.join(""));
    if (raw && index < length - 1) {
      refs.current[index + 1]?.focus();
      refs.current[index + 1]?.select();
    }
  };

  const handleKeyDown = (index: number) => (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace") {
      event.preventDefault();
      const next = cells.slice();
      if (next[index]) {
        next[index] = "";
        emit(next.join(""));
      } else if (index > 0) {
        next[index - 1] = "";
        emit(next.join(""));
        refs.current[index - 1]?.focus();
        refs.current[index - 1]?.select();
      }
    } else if (event.key === "Delete") {
      event.preventDefault();
      const next = cells.slice();
      next[index] = "";
      emit(next.join(""));
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      refs.current[index - 1]?.focus();
      refs.current[index - 1]?.select();
    } else if (event.key === "ArrowRight" && index < length - 1) {
      event.preventDefault();
      refs.current[index + 1]?.focus();
      refs.current[index + 1]?.select();
    } else if (event.key === "Home") {
      event.preventDefault();
      refs.current[0]?.focus();
      refs.current[0]?.select();
    } else if (event.key === "End") {
      event.preventDefault();
      refs.current[length - 1]?.focus();
      refs.current[length - 1]?.select();
    }
  };

  return (
    <GlassField label={label} hint={hint} error={error} success={success} className={className}>
      <div
        className={cx("glassri-otp-field", error && "glassri-otp-field--error", success && "glassri-otp-field--success")}
        role="group"
        aria-label={label}
        onPaste={(event) => {
          const raw = event.clipboardData?.getData("text") ?? "";
          if (clean(raw).length > 1) {
            event.preventDefault();
            fillFrom(focused ?? 0, raw);
          }
        }}
      >
        {cells.map((cell, index) => (
          <input
            key={index}
            ref={(node) => {
              refs.current[index] = node;
            }}
            className={cx(
              "glassri-otp-field__cell",
              cell && "glassri-otp-field__cell--filled",
              focused === index && "glassri-otp-field__cell--lens",
            )}
            type={masked ? "password" : "text"}
            inputMode={numeric ? "numeric" : "text"}
            autoComplete={index === 0 ? "one-time-code" : "off"}
            autoFocus={autoFocus && index === 0}
            aria-label={`Digit ${index + 1} of ${length}`}
            aria-invalid={error ? true : undefined}
            disabled={disabled}
            value={cell}
            onChange={handleChange(index)}
            onKeyDown={handleKeyDown(index)}
            onFocus={(event) => {
              setFocused(index);
              event.target.select();
            }}
            onBlur={() => setFocused((current) => (current === index ? null : current))}
          />
        ))}
      </div>
    </GlassField>
  );
}

/* Meter */

export interface GlassMeterZone {
  /** Zone runs from the previous zone boundary up to this value. */
  upTo: number;
  tone?: GlassTone;
  label?: string;
}

export interface GlassMeterProps {
  value: number;
  min?: number;
  max?: number;
  label: string;
  zones?: GlassMeterZone[];
  formatValue?: (value: number) => string;
  showValue?: boolean;
  className?: string;
}

/* Linear value meter with zones. The track shows zone bands, the fill
   takes the tone of the zone the value sits in, and the meter role
   announces value, range, and zone. */
export function GlassMeter({
  value,
  min = 0,
  max = 100,
  label,
  zones,
  formatValue = plainNumber,
  showValue = true,
  className,
}: GlassMeterProps) {
  const span = Math.max(max - min, 1);
  const fraction = clamp((value - min) / span, 0, 1);
  const sorted = (zones ?? []).slice().sort((a, b) => a.upTo - b.upTo);
  const currentZone = sorted.find((zone) => value <= zone.upTo) ?? sorted[sorted.length - 1];
  const fillTone = currentZone?.tone ?? "champagne";
  return (
    <div className={cx("glassri-meter", className)}>
      <div className="glassri-meter__head">
        <span className="glassri-field__label">{label}</span>
        {showValue ? (
          <span className="glassri-meter__value">
            {formatValue(value)}
            {currentZone?.label ? <small>{currentZone.label}</small> : null}
          </span>
        ) : null}
      </div>
      <div
        className="glassri-meter__track"
        role="meter"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={clamp(value, min, max)}
        aria-valuetext={`${formatValue(value)} of ${formatValue(max)}${currentZone?.label ? `, ${currentZone.label}` : ""}`}
      >
        {sorted.map((zone, index) => {
          const from = index === 0 ? min : sorted[index - 1].upTo;
          const left = clamp((from - min) / span, 0, 1) * 100;
          const width = clamp((clamp(zone.upTo, min, max) - from) / span, 0, 1) * 100;
          if (width <= 0) return null;
          return (
            <span
              key={`${zone.upTo}-${index}`}
              className="glassri-meter__zone"
              style={{
                left: `${left}%`,
                width: `${width}%`,
                background: `rgba(${TONE_RGB[zone.tone ?? "champagne"]}, 0.28)`,
              }}
              aria-hidden="true"
            />
          );
        })}
        <span
          className="glassri-meter__fill"
          style={{
            transform: `scaleX(${fraction})`,
            background: `linear-gradient(90deg, rgba(${TONE_RGB[fillTone]}, 0.55), ${TONE_HEX[fillTone]})`,
          }}
          aria-hidden="true"
        />
        {sorted.slice(0, -1).map((zone, index) => (
          <span
            key={`tick-${zone.upTo}-${index}`}
            className="glassri-meter__tick"
            style={{ left: `${clamp((zone.upTo - min) / span, 0, 1) * 100}%` }}
            aria-hidden="true"
          />
        ))}
      </div>
    </div>
  );
}

/* Toolbar */

export interface GlassToolbarItem {
  id: string;
  label: string;
  icon?: ReactNode;
  pressed?: boolean;
  disabled?: boolean;
  danger?: boolean;
  onSelect?: (item: GlassToolbarItem) => void;
}

export interface GlassToolbarGroup {
  id?: string;
  label?: string;
  items: GlassToolbarItem[];
}

export interface GlassToolbarProps {
  groups?: GlassToolbarGroup[];
  /** Single group shortcut when groups is unset. */
  items?: GlassToolbarItem[];
  label?: string;
  /** wrap flows to a new line, scroll keeps one line, menu tucks items
      past maxVisible into a More menu. */
  overflow?: "wrap" | "scroll" | "menu";
  maxVisible?: number;
  className?: string;
}

/* Grouped actions with separators and roving tabindex: one tab stop,
   arrows move, Home and End jump. Overflow can wrap, scroll, or fold
   the tail into a More menu. */
export function GlassToolbar({
  groups,
  items,
  label = "Toolbar",
  overflow = "wrap",
  maxVisible = 6,
  className,
}: GlassToolbarProps) {
  const resolvedGroups: GlassToolbarGroup[] = groups ?? [{ items: items ?? [] }];
  const flat = resolvedGroups.flatMap((group) => group.items);
  const useMenu = overflow === "menu" && flat.length > maxVisible;
  const visibleCount = useMenu ? maxVisible : flat.length;
  const overflowItems = useMenu ? flat.slice(maxVisible) : [];
  const [menuOpen, setMenuOpen] = useState(false);
  const [focusIndex, setFocusIndex] = useState(0);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const moreRef = useRef<HTMLButtonElement | null>(null);
  const menuId = useId();
  const focusableCount = visibleCount + (useMenu ? 1 : 0);

  const moveFocus = (next: number) => {
    const wrapped = ((next % focusableCount) + focusableCount) % focusableCount;
    setFocusIndex(wrapped);
    if (useMenu && wrapped === visibleCount) moreRef.current?.focus();
    else buttonRefs.current[wrapped]?.focus();
  };

  const onToolbarKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveFocus(focusIndex + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveFocus(focusIndex - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      moveFocus(0);
    } else if (event.key === "End") {
      event.preventDefault();
      moveFocus(focusableCount - 1);
    } else if (event.key === "Escape" && menuOpen) {
      setMenuOpen(false);
      moreRef.current?.focus();
    }
  };

  let flatIndex = -1;
  let renderedGroups = 0;
  return (
    <div
      className={cx("glassri-surface", "glassri-surface--soft", "glassri-toolbar", `glassri-toolbar--${overflow}`, className)}
      role="toolbar"
      aria-label={label}
      aria-orientation="horizontal"
      onKeyDown={onToolbarKeyDown}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setMenuOpen(false);
      }}
    >
      {resolvedGroups.map((group, groupIndex) => {
        const groupItems = group.items.filter(() => {
          flatIndex += 1;
          return flatIndex < visibleCount;
        });
        if (groupItems.length === 0) return null;
        const groupStart = flatIndex - group.items.length + 1;
        const showSeparator = renderedGroups > 0;
        renderedGroups += 1;
        return (
          <span key={group.id ?? groupIndex} className="glassri-toolbar__group" role="group" aria-label={group.label}>
            {showSeparator ? <span className="glassri-toolbar__separator" role="separator" aria-hidden="true" /> : null}
            {groupItems.map((item, itemIndex) => {
              const index = groupStart + itemIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  ref={(node) => {
                    buttonRefs.current[index] = node;
                  }}
                  tabIndex={focusIndex === index ? 0 : -1}
                  className={cx(
                    "glassri-toolbar__item",
                    item.pressed && "glassri-toolbar__item--pressed",
                    item.danger && "glassri-toolbar__item--danger",
                  )}
                  aria-pressed={item.pressed}
                  aria-label={item.label}
                  title={item.label}
                  disabled={item.disabled}
                  onFocus={() => setFocusIndex(index)}
                  onClick={() => item.onSelect?.(item)}
                >
                  {item.icon ? (
                    <span className="glassri-toolbar__icon" aria-hidden="true">
                      {item.icon}
                    </span>
                  ) : null}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </span>
        );
      })}
      {useMenu ? (
        <span className="glassri-toolbar__more-wrap">
          <span className="glassri-toolbar__separator" role="separator" aria-hidden="true" />
          <button
            type="button"
            ref={moreRef}
            tabIndex={focusIndex === visibleCount ? 0 : -1}
            className="glassri-toolbar__item"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onFocus={() => setFocusIndex(visibleCount)}
            onClick={() => setMenuOpen((current) => !current)}
          >
            More <span aria-hidden="true">▾</span>
          </button>
          {menuOpen ? (
            <span className="glassri-surface glassri-surface--strong glassri-toolbar__menu" role="menu" id={menuId} aria-label={`${label} overflow`}>
              {overflowItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  className={cx("glassri-toolbar__menu-item", item.danger && "glassri-toolbar__item--danger")}
                  disabled={item.disabled}
                  onClick={() => {
                    item.onSelect?.(item);
                    setMenuOpen(false);
                    moreRef.current?.focus();
                  }}
                >
                  {item.icon ? (
                    <span className="glassri-toolbar__icon" aria-hidden="true">
                      {item.icon}
                    </span>
                  ) : null}
                  <span>{item.label}</span>
                  {item.pressed ? (
                    <span className="glassri-toolbar__check" aria-hidden="true">
                      ✓
                    </span>
                  ) : null}
                </button>
              ))}
            </span>
          ) : null}
        </span>
      ) : null}
    </div>
  );
}

