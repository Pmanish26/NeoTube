import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { UploadCloud } from "lucide-react";
import { uploadVideoApi } from "../api/video.api";

const CATEGORIES = ["Music", "Gaming", "Education", "Tech", "Sports", "Comedy", "Vlogs", "General"];

export const Upload = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("General");
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnail, setThumbnail] = useState(null);
  const [progress, setProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!videoFile || !thumbnail) return toast.error("Video file and thumbnail are required");

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("category", category);
    formData.append("videoFile", videoFile);
    formData.append("thumbnail", thumbnail);

    setSubmitting(true);
    try {
      const video = await uploadVideoApi(formData, setProgress);
      toast.success("Uploaded! Gemini is generating a summary in the background.");
      navigate(`/watch/${video._id}`);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Upload failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex items-center gap-2">
        <UploadCloud className="text-signal" />
        <h1 className="font-display text-2xl font-semibold">Upload a video</h1>
      </div>
      <form onSubmit={submit} className="space-y-5 rounded-xl2 border border-line bg-surface p-6">
        <div>
          <label className="mb-1 block text-sm text-mist">Title</label>
          <input required value={title} onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-line bg-ink px-4 py-2.5 text-sm outline-none focus:border-signal" />
        </div>
        <div>
          <label className="mb-1 block text-sm text-mist">Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4}
            className="w-full rounded-lg border border-line bg-ink px-4 py-2.5 text-sm outline-none focus:border-signal" />
        </div>
        <div>
          <label className="mb-1 block text-sm text-mist">Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border border-line bg-ink px-4 py-2.5 text-sm outline-none focus:border-signal">
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm text-mist">Video file</label>
          <input required type="file" accept="video/*" onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
            className="w-full text-sm text-mist file:mr-4 file:rounded-full file:border-0 file:bg-signal file:px-4 file:py-2 file:text-white" />
        </div>
        <div>
          <label className="mb-1 block text-sm text-mist">Thumbnail</label>
          <input required type="file" accept="image/*" onChange={(e) => setThumbnail(e.target.files?.[0] || null)}
            className="w-full text-sm text-mist file:mr-4 file:rounded-full file:border-0 file:bg-signal file:px-4 file:py-2 file:text-white" />
        </div>

        {submitting && (
          <div className="h-2 w-full overflow-hidden rounded-full bg-surfaceRaised">
            <div className="h-full bg-signal transition-all" style={{ width: `${progress}%` }} />
          </div>
        )}

        <button disabled={submitting} className="w-full rounded-lg bg-signal py-2.5 text-sm font-medium disabled:opacity-60">
          {submitting ? `Uploading... ${progress}%` : "Publish video"}
        </button>
      </form>
    </div>
  );
};
