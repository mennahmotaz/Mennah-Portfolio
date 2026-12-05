import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { mediaAPI } from "../../services/mediaAPI";
import { enqueue, getUploads, watchUploads, sizeLabel } from "../../services/uploadQueue";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const inputClass =
  "w-full rounded-xl border border-[#24251D]/10 bg-[#F8F6F1] px-4 py-3 text-sm text-[#24251D] outline-none focus:border-[#B58D70] transition";

const toAsset = (file) => ({
  publicId: file.publicId || "",
  assetId: file.assetId || "",
  secureUrl: file.secureUrl || "",
  resourceType: "raw",
  format: file.format || "pdf",
  alt: "",
  bytes: Number.isFinite(file.bytes) ? file.bytes : null,
  width: null,
  height: null,
});

const fileLabel = (asset) => (asset.publicId || "").split("/").pop() || "CV file";

/**
 * CV settings: upload a PDF (stored in the media account like every other file) or paste a
 * link. The site's "Download CV" button appears as soon as one of them is set.
 */
export default function CvEditor({ cv, cvUrl, onChange }) {
  const inputRef = useRef(null);
  const known = useRef(new Set());
  const waiting = useRef(false);
  const [files, setFiles] = useState([]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(null);
  const uploads = useSyncExternalStore(watchUploads, getUploads);
  const job = uploads.filter((row) => /\.(pdf|docx?)$/i.test(row.name)).at(-1);
  const current = cv?.secureUrl ? cv : null;

  // The latest props live in a ref so the file list is not reloaded on every keystroke.
  const latest = useRef({ onChange, cvUrl });
  useEffect(() => { latest.current = { onChange, cvUrl }; });
  const pick = useCallback((file) => latest.current.onChange({ cv: toAsset(file), cvUrl: latest.current.cvUrl }), []);

  const refresh = useCallback(
    () =>
      mediaAPI
        .list({ type: "raw", limit: 50 })
        .then((result) => {
          const rows = result.media || [];
          setFiles(rows);
          if (waiting.current) {
            const fresh = rows.find((row) => !known.current.has(row._id));
            if (fresh) {
              waiting.current = false;
              pick(fresh);
              setNotice("CV uploaded and selected. Don't forget to save the draft.");
            }
          }
          known.current = new Set(rows.map((row) => row._id));
        })
        .catch((error) => setNotice(error.message)),
    [pick],
  );

  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => {
    window.addEventListener("portfolio-media-ready", refresh);
    return () => window.removeEventListener("portfolio-media-ready", refresh);
  }, [refresh]);

  function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setNotice("");
    waiting.current = true;
    enqueue([file]);
  }

  async function remove(file) {
    if (!window.confirm("Delete " + fileLabel(file) + " permanently?")) return;
    setBusy(file._id);
    try {
      await mediaAPI.delete(file._id);
      setFiles((rows) => rows.filter((row) => row._id !== file._id));
      setNotice("File deleted.");
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(null);
    }
  }

  const uploading = job && !["success", "error"].includes(job.status);

  return (
    <div className="rounded-2xl bg-white border border-[#24251D]/10 p-5 space-y-5" data-control="cv">
      <div>
        <h3 className="font-semibold text-sm">CV / Resume</h3>
        <p className="text-xs text-[#737660] mt-1">
          Adds a “Download CV” button to the hero section. Upload a PDF, or paste a link to it.
        </p>
      </div>

      {current ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#E8D7C5]/50 p-4">
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{fileLabel(current)}</p>
            <p className="text-[11px] text-[#737660]">
              PDF{current.bytes ? " · " + sizeLabel(current.bytes) : ""} · currently used on the site
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <a className="underline" href={API_URL + "/admin/portfolio/cv"} target="_blank" rel="noreferrer">
              Test download
            </a>
            <button type="button" className="text-red-600" onClick={() => onChange({ cv: {}, cvUrl })}>
              Remove
            </button>
          </div>
        </div>
      ) : (
        <p className="text-xs text-[#737660]">No CV file selected.</p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="rounded-xl bg-[#24251D] px-4 py-2.5 text-sm text-[#E8D7C5] hover:bg-[#737660] disabled:opacity-50"
        >
          {current ? "Upload a new PDF" : "Upload CV (PDF)"}
        </button>
        <input ref={inputRef} type="file" accept="application/pdf,.pdf" onChange={upload} className="hidden" />
        {job && (
          <span role="status" className="text-xs text-[#737660]">
            {job.status === "error" ? job.error : `${job.name} · ${job.status} · ${job.progress}%`}
          </span>
        )}
      </div>

      {files.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer text-xs text-[#737660]">Previously uploaded CV files ({files.length})</summary>
          <ul className="mt-3 space-y-2">
            {files.map((file) => {
              const selected = current?.publicId === file.publicId;
              return (
                <li key={file._id} className="flex items-center justify-between gap-3 rounded-lg border border-[#24251D]/10 px-3 py-2">
                  <span className="min-w-0 truncate text-xs">
                    {fileLabel(file)} · {sizeLabel(file.bytes || 0)} · {new Date(file.createdAt).toLocaleDateString()}
                  </span>
                  <span className="flex shrink-0 items-center gap-3 text-xs">
                    {selected ? (
                      <span className="text-[#737660]">In use</span>
                    ) : (
                      <>
                        <button type="button" className="underline" onClick={() => pick(file)}>Use</button>
                        <button type="button" className="text-red-600" disabled={busy === file._id} onClick={() => remove(file)}>
                          Delete
                        </button>
                      </>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </details>
      )}

      <label className="block space-y-2">
        <span className="text-sm font-medium">Or link to your CV (Google Drive, Dropbox, your own site…)</span>
        <input
          type="url"
          className={inputClass}
          placeholder="https://"
          value={cvUrl ?? ""}
          onChange={(event) => onChange({ cv, cvUrl: event.target.value })}
        />
        <span className="block text-[11px] text-[#737660]">
          Used only when no PDF is selected above. The link opens in a new tab.
        </span>
      </label>

      {notice && <p role="status" className="text-xs text-[#737660]">{notice}</p>}
    </div>
  );
}
