import { useState } from "react";
import { apiRequest } from "../../services/api";
export default function PasswordSettings() {
  const [busy,setBusy]=useState(false), [message,setMessage]=useState("");
  async function submit(event) {
    event.preventDefault();
    const form=event.currentTarget, values=new FormData(form);
    if(values.get("newPassword")!==values.get("confirm")) {setMessage("New passwords do not match.");return;}
    setBusy(true);setMessage("");
    try {
      await apiRequest("/auth/password",{method:"PUT",body:JSON.stringify({currentPassword:values.get("currentPassword"),newPassword:values.get("newPassword")})});
      form.reset();setMessage("Password updated. Other sessions have been signed out.");
    } catch(error){setMessage(error.message);}finally{setBusy(false);}
  }
  return <form className="grid gap-4 max-w-md" onSubmit={submit}><h2 className="text-xl font-semibold">Change password</h2>
    {[["currentPassword","Current password"],["newPassword","New password (at least 12 characters)"],["confirm","Confirm new password"]].map(([key,label])=>
      <label key={key}>{label}<input required type="password" name={key} minLength={key==="currentPassword"?1:12} maxLength={128}
        autoComplete={key==="currentPassword"?"current-password":"new-password"} className="w-full rounded-xl border p-3"/></label>)}
    <button disabled={busy} className="rounded-xl bg-[#24251D] text-white p-3">Change password</button><p role="status">{message}</p></form>;
}
