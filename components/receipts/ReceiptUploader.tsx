"use client";
import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, FileImage, FileText, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { cn, formatFileSize } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { generateReactHelpers } from "@uploadthing/react";
import type { OurFileRouter } from "@/lib/uploadthing";

const { uploadFiles } = generateReactHelpers<OurFileRouter>();

interface FileItem {
  file: File;
  status: "pending" | "uploading" | "processing" | "done" | "error";
  errorMsg?: string;
}

export default function ReceiptUploader() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const router = useRouter();

  const onDrop = useCallback((accepted: File[]) => {
    setFiles((prev) => [...prev, ...accepted.map((f) => ({ file: f, status: "pending" as const }))]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/jpeg": [".jpg",".jpeg"], "image/png": [".png"], "image/webp": [".webp"], "application/pdf": [".pdf"] },
    maxSize: 16 * 1024 * 1024,
    maxFiles: 10,
    onDropRejected: (r) => r.forEach(({ errors }) => toast.error(errors[0]?.message ?? "File rejected")),
  });

  const uploadFile = async (idx: number) => {
    const item = files[idx];
    if (!item || item.status !== "pending") return;
    setFiles((p) => p.map((f, i) => i === idx ? { ...f, status: "uploading" } : f));
    try {
      const uploaded = await uploadFiles("receiptUploader", { files: [item.file] });
      if (!uploaded?.length) throw new Error("Upload failed");
      const { url, name, type } = uploaded[0] as any;
      setFiles((p) => p.map((f, i) => i === idx ? { ...f, status: "processing" } : f));
      const res = await fetch("/api/upload", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url, name, type }) });
      if (!res.ok) throw new Error((await res.json()).error ?? "Failed");
      setFiles((p) => p.map((f, i) => i === idx ? { ...f, status: "done" } : f));
      toast.success(`${item.file.name} uploaded — AI processing started`);
    } catch (err: any) {
      setFiles((p) => p.map((f, i) => i === idx ? { ...f, status: "error", errorMsg: err?.message } : f));
      toast.error(`Failed: ${item.file.name}`);
    }
  };

  const uploadAll = async () => {
    const pending = files.map((f, i) => i).filter((i) => files[i].status === "pending");
    for (const i of pending) await uploadFile(i);
  };

  const hasPending = files.some((f) => f.status === "pending");
  const allDone    = files.length > 0 && files.every((f) => f.status === "done");

  return (
    <div className="space-y-4">
      <div {...getRootProps()} className={cn("border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200", isDragActive ? "border-primary bg-primary/5 scale-[1.01]" : "border-border hover:border-primary/50 hover:bg-muted/50")}>
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-3">
          <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center", isDragActive ? "bg-primary/20" : "bg-muted")}>
            <Upload className={cn("w-7 h-7", isDragActive ? "text-primary" : "text-muted-foreground")} />
          </div>
          <div>
            <p className="font-semibold text-sm">{isDragActive ? "Drop receipts here" : "Drag & drop receipts"}</p>
            <p className="text-xs text-muted-foreground mt-1">or <span className="text-primary underline underline-offset-2">browse files</span></p>
          </div>
          <p className="text-[11px] text-muted-foreground">JPG, PNG, WEBP, PDF · Max 16 MB · Up to 10 files</p>
        </div>
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((item, idx) => (
            <div key={idx} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-card">
              <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                {item.file.type === "application/pdf" ? <FileText className="w-4 h-4 text-red-500" /> : <FileImage className="w-4 h-4 text-blue-500" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{item.file.name}</p>
                <p className="text-xs text-muted-foreground">{formatFileSize(item.file.size)}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {item.status === "pending" && <button onClick={() => uploadFile(idx)} className="text-xs px-3 py-1.5 rounded-lg bg-primary text-white hover:bg-primary/90 font-medium">Upload</button>}
                {(item.status === "uploading" || item.status === "processing") && <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Loader2 className="w-3.5 h-3.5 animate-spin" />{item.status === "uploading" ? "Uploading…" : "Processing…"}</div>}
                {item.status === "done" && <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-medium"><CheckCircle2 className="w-3.5 h-3.5" />Done</div>}
                {item.status === "error" && <div className="flex items-center gap-1.5 text-xs text-red-600" title={item.errorMsg}><AlertCircle className="w-3.5 h-3.5" />Failed</div>}
                {item.status === "pending" && <button onClick={() => setFiles((p) => p.filter((_, i) => i !== idx))} className="p-1 rounded hover:bg-muted text-muted-foreground"><X className="w-3.5 h-3.5" /></button>}
              </div>
            </div>
          ))}
          <div className="flex items-center gap-3 pt-1">
            {hasPending && <button onClick={uploadAll} className="flex-1 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90">Upload All ({files.filter((f) => f.status === "pending").length})</button>}
            {allDone && <button onClick={() => router.push("/receipts")} className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700">View Receipts →</button>}
            <button onClick={() => setFiles([])} className="py-2.5 px-4 rounded-xl border border-border text-sm text-muted-foreground hover:bg-muted">Clear</button>
          </div>
        </div>
      )}
    </div>
  );
}
