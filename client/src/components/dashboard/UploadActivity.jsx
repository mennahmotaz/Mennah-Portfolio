import {useSyncExternalStore} from "react";
import {getUploads,watchUploads} from "../../services/uploadQueue";
export default function UploadActivity({onOpen}) {
  const rows=useSyncExternalStore(watchUploads,getUploads);
  const job=rows.find(row=>!["success","error"].includes(row.status)) ?? rows.find(row=>row.status==="error");
  return job && <button className="mx-5 my-2 rounded-lg bg-white px-4 py-2 text-left" onClick={onOpen}>
    Media · {job.name} · {job.status} · {job.progress}%</button>;
}
