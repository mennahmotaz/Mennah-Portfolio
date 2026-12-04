import Loader from "../components/Loader";
import Help from "../components/dashboard/Help";
import useTabIcon from "../hooks/useTabIcon";
import { useEffect, useRef, useState } from "react";

import { focusPreviewTarget } from "../components/dashboard/previewTargets";
import {getUploads, resetUploads} from "../services/uploadQueue";
import VersionHistory from "../components/dashboard/VersionHistory";
import Sidebar from "../components/dashboard/Sidebar";
import Topbar from "../components/dashboard/Topbar";
import Editor from "../components/dashboard/Editor";
import MobilePreview from "../components/dashboard/MobilePreview";
import UploadActivity from "../components/dashboard/UploadActivity";
import MediaLibrary from "../components/dashboard/MediaLibrary";
import { portfolioAPI } from "../services/api";

export default function Dashboard({ admin, onLogout }) {
  const [content, setContent] = useState(null);
  useTabIcon(content?.editorial?.tabIcon);

  const [editorLayout, setEditorLayout] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  const editorRef=useRef(null);
  const [selection,setSelection]=useState(null);
  function pick(target) {
    setActiveTab(target.split(":")[0]);
    setSelection({target});
  }
  useEffect(()=>{ if(selection) focusPreviewTarget(editorRef.current, selection.target); },[selection]);
  const [draftVersion, setDraftVersion] = useState(0);
  const [publishedVersion, setPublishedVersion] = useState(0);

  const [savedSnapshot, setSavedSnapshot] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let mounted = true;

    const loadDraft = async () => {
      try {
        const result = await portfolioAPI.getDraft();

        if (!mounted) return;

        setContent(result.draft);
        setEditorLayout(result.editorLayout);
        setDraftVersion(result.draftVersion);
        setPublishedVersion(result.publishedVersion);

        setSavedSnapshot(JSON.stringify(result.draft));
      } catch (err) {
        if (mounted) {
          setError(err.message || "Unable to load portfolio");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadDraft();

    return () => {
      mounted = false;
    };
  }, []);

  const dirty =
    content !== null &&
    savedSnapshot !== null &&
    JSON.stringify(content) !== savedSnapshot;

  const hasContent = Boolean(
    content?.profile?.name?.trim() ||
    content?.profile?.role?.trim() ||
    content?.profile?.introduction?.trim() ||
    content?.about?.heading?.trim() ||
    content?.about?.description?.trim() ||
    content?.projects?.length ||
    content?.films?.length ||
    content?.process?.length ||
    content?.experience?.length ||
    content?.skills?.length ||
    content?.contact?.email?.trim() ||
    (content?.editorial && (draftVersion > 0 || dirty)),
  );

  const handleSave = async () => {
    if (!content || !dirty || saving) return null;

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const result = await portfolioAPI.saveDraft(draftVersion, content);

      setDraftVersion(result.draftVersion);

      setSavedSnapshot(JSON.stringify(content));

      setNotice(
        result.revisionRecorded
          ? "Draft saved and revision recorded."
          : "Draft saved, but revision recording needs attention.",
      );

      return result.draftVersion;
    } catch (err) {
      setError(err.message || "Unable to save draft");
      return null;
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!content || !hasContent || publishing || saving) return;

    setPublishing(true);
    setError("");
    setNotice("");

    try {
      let versionToPublish = draftVersion;

      if (dirty) {
        const savedVersion = await handleSave();

        if (savedVersion === null) {
          return;
        }

        versionToPublish = savedVersion;
      }

      const result = await portfolioAPI.publish(versionToPublish);

      setPublishedVersion(result.publishedVersion);

      setNotice("Your portfolio has been published successfully.");
    } catch (err) {
      setError(err.message || "Unable to publish portfolio");
    } finally {
      setPublishing(false);
    }
  };

  const [restoring, setRestoring] = useState(false);
  async function restore(row) {
    if (saving || publishing || restoring) return;
    setRestoring(true);
    setNotice("");
    setError("");
    try {
      const result = await portfolioAPI.restoreRevision(row._id, draftVersion);
      setContent(result.draft);
      setSavedSnapshot(JSON.stringify(result.draft));
      setDraftVersion(result.draftVersion);
      setPublishedVersion(result.publishedVersion);
      setNotice("Restored " + row.type + " v" + row.version + " as draft v" + result.draftVersion + ".");
    } catch (err) {
      setError(err.message || "Unable to restore version");
    } finally {
      setRestoring(false);
    }
  }

  useEffect(()=>()=>resetUploads(),[]);

  // Closing the tab would silently drop unsaved edits or a half-finished upload.
  useEffect(()=>{
    function warn(event) {
      const uploading = getUploads().some(job => !["success","error"].includes(job.status));
      if (!dirty && !uploading) return;
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", warn);
    return ()=>window.removeEventListener("beforeunload", warn);
  },[dirty]);

  const handleLogout = async () => {
    await onLogout();
  };

  if (loading) {
    return <Loader />;
  }

  if (!content) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#E8D7C5] p-5">
        <div className="bg-white p-8 rounded-2xl max-w-md w-full">
          <h2 className="font-semibold text-xl">Unable to load portfolio</h2>

          <p className="text-sm text-red-600 mt-3">{error}</p>

          <button
            onClick={() => window.location.reload()}
            className="mt-5 bg-[#24251D] text-white rounded-xl px-5 py-3 text-sm"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[245px_minmax(0,1fr)] bg-[#F3F0E9]">
      <Sidebar admin={admin} activeTab={activeTab} onSelect={tab => { if (!restoring) setActiveTab(tab); }} />

      <div className="min-w-0 flex flex-col">
        <Topbar
          activeTab={activeTab}
          restoring={restoring}
          dirty={dirty}
          saving={saving}
          publishing={publishing}
          onSave={handleSave}
          onPublish={handlePublish}
          onLogout={handleLogout}
          canPublish={hasContent}
        />

        <div className="px-5 md:px-8 py-5 flex flex-wrap gap-3 items-center justify-between border-b border-[#24251D]/5">
          <div className="flex gap-5 text-xs text-[#737660]">
            <span>Draft v{draftVersion}</span>

            <span>{publishedVersion ? "Live v" + publishedVersion : "Unpublished"}</span>
            <button disabled={restoring} className="underline underline-offset-4" onClick={() => setActiveTab("history")}>Version history</button>
          </div>

          <span
            className={`text-xs ${dirty ? "text-amber-700" : "text-green-700"}`}
          >
            {dirty ? "● Unsaved changes" : "● Up to date"}
          </span>
        </div>

        {error && (
          <div role="alert" className="mx-5 md:mx-8 mt-5 rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
            {error}
          </div>
        )}

        {notice && (
          <div role="status" className="mx-5 md:mx-8 mt-5 rounded-xl bg-green-50 border border-green-200 text-green-800 px-4 py-3 text-sm">
            {notice}
          </div>
        )}

        {activeTab!=="media" && <UploadActivity onOpen={()=>setActiveTab("media")}/>}
        <main className="p-5 md:p-8">
          {activeTab === "help" ? <Help onNavigate={setActiveTab}/> : activeTab === "history" ? (
            <VersionHistory draftVersion={draftVersion} publishedVersion={publishedVersion} dirty={dirty}
              busy={restoring || saving || publishing} onRestore={restore} />
          ) : activeTab === "media" ? (
            <MediaLibrary />
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(300px,360px)] gap-8 items-start">
              <section ref={editorRef} className="min-w-0">
                <Editor
                  onNavigate={setActiveTab}
                  layout={editorLayout}
                  onLayoutChange={setEditorLayout}
                  activeTab={activeTab}
                  content={content}
                  onChange={setContent}
                />
              </section>

              <aside className="xl:sticky xl:top-6">
                <MobilePreview content={content} onPick={pick} />
              </aside>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
