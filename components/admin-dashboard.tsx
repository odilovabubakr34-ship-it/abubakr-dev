"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { signOutAction } from "@/app/admin/login/actions";
import { ThemeToggle } from "@/components/theme-toggle";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { ADMIN_RESOURCES, type FieldConfig, type ResourceName } from "@/lib/admin-resources";
import { ArrowUpRight, Check, ChevronRight, FileText, FolderKanban, GraduationCap, ImagePlus, LayoutDashboard, LogOut, Mail, Pencil, Plus, Settings2, ShieldCheck, Sparkles, Trash2, UserRound, Wrench, X, BriefcaseBusiness, Award, Link2 } from "lucide-react";

type Row = Record<string, any>;
type Message = { id: string; name: string; email: string; subject: string; message: string; status: "read" | "unread"; created_at: string };
type Section = "overview" | ResourceName | "messages";

const NAV: { key: Section; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "profiles", label: "Profile", icon: UserRound },
  { key: "projects", label: "Projects", icon: FolderKanban },
  { key: "skills", label: "Skills", icon: Wrench },
  { key: "experiences", label: "Experience", icon: BriefcaseBusiness },
  { key: "education", label: "Education", icon: GraduationCap },
  { key: "achievements", label: "Achievements", icon: Award },
  { key: "creative_works", label: "Creative work", icon: Sparkles },
  { key: "social_links", label: "Social links", icon: Link2 },
  { key: "messages", label: "Messages", icon: Mail },
  { key: "site_settings", label: "SEO & settings", icon: Settings2 },
];

function titleFor(resource: ResourceName, item: Row) {
  return String(item.title || item.name || item.company || item.institution || item.platform || item.site_title || item.role || "Untitled entry");
}

export function AdminDashboard({ initialContent, initialMessages, email }: { initialContent: Record<string, Row[]>; initialMessages: Message[]; email: string }) {
  const router = useRouter();
  const [section, setSection] = useState<Section>("overview");
  const [content, setContent] = useState(initialContent);
  const [messages, setMessages] = useState(initialMessages);
  const [editing, setEditing] = useState<Row | null>(null);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const stats = useMemo(() => [
    { label: "Projects", value: content.projects?.length || 0 },
    { label: "Skills", value: content.skills?.length || 0 },
    { label: "Creative works", value: content.creative_works?.length || 0 },
    { label: "Unread messages", value: messages.filter((m) => m.status === "unread").length },
  ], [content, messages]);

  async function refreshResource(resource: ResourceName) {
    const response = await fetch(`/api/admin/content?resource=${resource}`, { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not refresh entries");
    setContent((current) => ({ ...current, [resource]: result.data }));
  }

  async function saveRecord(resource: ResourceName, values: Row, id?: string) {
    setBusy(true); setNotice("");
    try {
      const response = await fetch("/api/admin/content", {
        method: id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(id ? { resource, id, values } : { resource, values }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save this entry");
      await refreshResource(resource);
      setEditing(null); setCreating(false); setNotice("Changes saved successfully.");
      router.refresh();
    } catch (error) { setNotice(error instanceof Error ? error.message : "Something went wrong."); }
    finally { setBusy(false); }
  }

  async function deleteRecord(resource: ResourceName, id: string) {
    if (!window.confirm("Delete this entry? This action cannot be undone.")) return;
    setBusy(true); setNotice("");
    try {
      const response = await fetch(`/api/admin/content?resource=${resource}&id=${id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not delete this entry");
      await refreshResource(resource); setNotice("Entry deleted."); router.refresh();
    } catch (error) { setNotice(error instanceof Error ? error.message : "Something went wrong."); }
    finally { setBusy(false); }
  }

  async function refreshMessages() {
    const response = await fetch("/api/admin/messages", { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not load messages");
    setMessages(result.data);
  }

  async function updateMessage(message: Message, action: "read" | "unread" | "delete") {
    setBusy(true); setNotice("");
    try {
      const response = action === "delete"
        ? await fetch(`/api/admin/messages?id=${message.id}`, { method: "DELETE" })
        : await fetch("/api/admin/messages", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: message.id, status: action }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update message");
      await refreshMessages(); setNotice(action === "delete" ? "Message deleted." : "Message status updated.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Something went wrong."); }
    finally { setBusy(false); }
  }

  const selectedResource = section !== "overview" && section !== "messages" ? section : null;
  const resource = selectedResource ? ADMIN_RESOURCES[selectedResource] : null;

  return <div className="admin-layout">
    <aside className="admin-sidebar">
      <div className="admin-brand"><a className="brand" href="/">ABUBAKR<span>.</span>DEV</a><small>Portfolio control center</small></div>
      <div><div className="admin-nav-label">Workspace</div><nav className="admin-nav">{NAV.map((item) => { const Icon = item.icon; return <button key={item.key} className={section === item.key ? "active" : ""} onClick={() => { setSection(item.key); setNotice(""); }}><Icon size={15} />{item.label}{item.key === "messages" && messages.some((m) => m.status === "unread") ? <span style={{ marginLeft: "auto", fontSize: 9, color: "var(--accent)" }}>{messages.filter((m) => m.status === "unread").length}</span> : null}</button>; })}</nav></div>
      <div className="admin-sidebar-bottom"><div style={{ padding: "0 10px", color: "var(--muted)", fontSize: 10, overflow: "hidden", textOverflow: "ellipsis" }}>{email}</div><form action={signOutAction}><button className="admin-nav" style={{ border: 0, background: "transparent", width: "100%", padding: 0 }}><span style={{ display: "flex", gap: 11, alignItems: "center", padding: 11, color: "var(--muted)", fontSize: 12 }}><LogOut size={15} />Sign out</span></button></form></div>
    </aside>

    <main className="admin-main">
      <header className="admin-topbar"><div><h1>{section === "overview" ? "Overview" : section === "messages" ? "Contact messages" : resource?.label}</h1><p className="admin-subtitle">{section === "overview" ? "A clear view of your portfolio content." : section === "messages" ? "Messages submitted through your public contact form." : resource?.description}</p></div><div className="admin-actions"><ThemeToggle /><a className="admin-button" href="/" target="_blank" rel="noreferrer">View site <ArrowUpRight size={13} /></a></div></header>

      {section === "overview" && <>
        <div className="admin-cards">{stats.map((stat) => <div className="admin-stat" key={stat.label}><span>{stat.label}</span><strong>{stat.value}</strong></div>)}</div>
        <div className="admin-panel"><div className="admin-panel-head"><div><h2>Quick actions</h2><p>Manage the sections that make up your public identity.</p></div><ShieldCheck size={17} color="var(--accent)" /></div><div className="admin-list">{["projects", "skills", "creative_works", "social_links"].map((key) => { const config = ADMIN_RESOURCES[key as ResourceName]; const Icon = key === "projects" ? FolderKanban : key === "skills" ? Wrench : key === "creative_works" ? Sparkles : Link2; return <button className="admin-list-item" key={key} onClick={() => setSection(key as ResourceName)} style={{ border: 0, background: "transparent", textAlign: "left", width: "100%", cursor: "pointer" }}><Icon size={17} color="var(--accent)" /><div className="admin-list-copy"><strong>{config.label}</strong><small>{content[key]?.length || 0} entries</small></div><ChevronRight size={15} color="var(--muted-2)" /></button>; })}</div></div>
        <div className="admin-panel" style={{ marginTop: 18 }}><div className="admin-panel-head"><div><h2>Privacy & publishing</h2><p>Keep your public portfolio accurate and intentional.</p></div></div><div style={{ padding: 21, display: "grid", gap: 12, color: "var(--muted)", fontSize: 11, lineHeight: 1.7 }}><div style={{ display: "flex", gap: 10 }}><ShieldCheck size={15} color="var(--accent)" /> Contact messages and admin records are private to authorized admins.</div><div style={{ display: "flex", gap: 10 }}><ImagePlus size={15} color="var(--accent)" /> Portfolio images are stored in Supabase Storage.</div><div style={{ display: "flex", gap: 10 }}><FileText size={15} color="var(--accent)" /> Only entries marked as visible appear on the public website.</div></div></div>
      </>}

      {selectedResource && resource && <div className="admin-panel"><div className="admin-panel-head"><div><h2>{resource.label}</h2><p>{content[selectedResource]?.length || 0} saved {resource.singular}{(content[selectedResource]?.length || 0) === 1 ? "" : "s"}</p></div>{selectedResource !== "profiles" && selectedResource !== "site_settings" ? <button className="admin-button primary" onClick={() => { setEditing(null); setCreating(true); }}><Plus size={14} /> Add {resource.singular}</button> : <button className="admin-button" onClick={() => { setEditing(content[selectedResource]?.[0] || null); setCreating(true); }}><Pencil size={13} /> Edit</button>}</div>
        <div className="admin-list">{(content[selectedResource] || []).map((item) => <div className="admin-list-item" key={String(item.id || titleFor(selectedResource, item))}><div className="admin-list-copy"><strong>{titleFor(selectedResource, item)}</strong><small>{String(item.short_description || item.description || item.url || item.title || item.name || "No additional details")}</small></div><div className="admin-list-actions"><span className="message-status">{item.is_public === false ? "Hidden" : "Published"}</span>{item.id && <button className="admin-icon-button" title="Edit" onClick={() => setEditing(item)}><Pencil size={13} /></button>}{item.id && selectedResource !== "profiles" && selectedResource !== "site_settings" && <button className="admin-icon-button" title="Delete" onClick={() => deleteRecord(selectedResource, String(item.id))} disabled={busy}><Trash2 size={13} /></button>}</div></div>)}
          {!content[selectedResource]?.length && <div className="admin-empty"><strong>No {resource.label.toLowerCase()} yet</strong>Add your first entry when you’re ready. Nothing is fabricated or displayed publicly until you add it.</div>}
        </div>
      </div>}

      {section === "messages" && <div className="admin-panel"><div className="admin-panel-head"><div><h2>Inbox</h2><p>{messages.length} messages received</p></div><button className="admin-button" onClick={() => refreshMessages()}><ArrowUpRight size={13} /> Refresh</button></div><div className="admin-list">{messages.map((message) => <div className="admin-list-item" key={message.id} style={{ alignItems: "flex-start" }}><div className="admin-list-copy"><strong>{message.subject} <span className="message-status" style={{ marginLeft: 8 }}>{message.status}</span></strong><small>{message.name} · {message.email} · {new Date(message.created_at).toLocaleString()}</small><p style={{ fontSize: 12, lineHeight: 1.7, color: "var(--muted)", whiteSpace: "pre-wrap", margin: "10px 0 0" }}>{message.message}</p></div><div className="admin-list-actions">{message.status === "unread" ? <button className="admin-icon-button" title="Mark as read" onClick={() => updateMessage(message, "read")}><Check size={13} /></button> : <button className="admin-icon-button" title="Mark unread" onClick={() => updateMessage(message, "unread")}><Mail size={13} /></button>}<button className="admin-icon-button" title="Delete" onClick={() => updateMessage(message, "delete")}><Trash2 size={13} /></button></div></div>)}{messages.length === 0 && <div className="admin-empty"><strong>Your inbox is clear</strong>Messages submitted through the public contact form will appear here.</div>}</div></div>}

      {notice && <p className="admin-toast" role="status" style={{ marginTop: 15 }}>{notice}</p>}
      {creating && selectedResource && resource && <RecordModal resource={selectedResource} fields={resource.fields as FieldConfig[]} title={`Add ${resource.singular}`} busy={busy} onClose={() => setCreating(false)} onSave={(values) => saveRecord(selectedResource, values)} />}
      {editing && selectedResource && resource && <RecordModal resource={selectedResource} fields={resource.fields as FieldConfig[]} initial={editing} title={`Edit ${resource.singular}`} busy={busy} onClose={() => setEditing(null)} onSave={(values) => saveRecord(selectedResource, values, String(editing.id))} />}
    </main>
  </div>;
}

function RecordModal({ resource, fields, initial, title, busy, onClose, onSave }: { resource: ResourceName; fields: FieldConfig[]; initial?: Row | null; title: string; busy: boolean; onClose: () => void; onSave: (values: Row) => void }) {
  const [values, setValues] = useState<Row>(() => {
    const starting: Row = {};
    fields.forEach((field) => { starting[field.key] = initial?.[field.key] ?? (field.type === "checkbox" ? field.key === "is_public" : ""); });
    return starting;
  });
  const [uploading, setUploading] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function uploadImage(field: FieldConfig, file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) { setError("Choose an image file."); return; }
    if (file.size > 5 * 1024 * 1024) { setError("Image must be 5 MB or smaller."); return; }
    setUploading(field.key); setError("");
    try {
      const supabase = createBrowserSupabaseClient();
      const extension = file.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "webp";
      const path = `${resource}/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from("portfolio-media").upload(path, file, { cacheControl: "3600", upsert: false });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from("portfolio-media").getPublicUrl(path);
      setValues((current) => ({ ...current, [field.key]: data.publicUrl }));
    } catch (uploadError) { setError(uploadError instanceof Error ? uploadError.message : "Image upload failed. Check Storage policies."); }
    finally { setUploading(null); }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    for (const field of fields) if (field.required && !String(values[field.key] || "").trim()) { setError(`${field.label} is required.`); return; }
    onSave(values);
  }

  return <div className="admin-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header className="admin-modal-header"><h2 id="modal-title">{title}</h2><button className="admin-icon-button" onClick={onClose} aria-label="Close"><X size={15} /></button></header><form className="admin-form" onSubmit={submit}>
    {fields.map((field) => <div className={`field ${field.type === "textarea" || field.type === "image" || field.type === "tags" ? "full" : ""}`} key={field.key}>
      {field.type === "checkbox" ? <label className="admin-check"><input type="checkbox" checked={Boolean(values[field.key])} onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.checked }))} />{field.label}</label> : <>
        <label htmlFor={`field-${field.key}`}>{field.label}{field.required ? " *" : ""}</label>
        {field.type === "textarea" || field.type === "tags" ? <textarea id={`field-${field.key}`} value={Array.isArray(values[field.key]) ? values[field.key].join(", ") : String(values[field.key] || "")} placeholder={field.placeholder || ""} onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))} /> : field.type === "image" ? <><input id={`field-${field.key}`} type="url" value={String(values[field.key] || "")} placeholder="Image URL or upload below" onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))} /><label className="admin-button" style={{ marginTop: 8, width: "fit-content", cursor: "pointer" }}><ImagePlus size={13} />{uploading === field.key ? "Uploading..." : "Upload image"}<input type="file" accept="image/png,image/jpeg,image/webp,image/avif" hidden disabled={Boolean(uploading)} onChange={(event) => uploadImage(field, event.target.files?.[0])} /></label>{values[field.key] && <><Image className="admin-image-preview" src={String(values[field.key])} alt="Selected upload preview" width={600} height={300} unoptimized /><button type="button" className="admin-button danger" style={{ marginTop: 7, width: "fit-content" }} onClick={async () => {
          const url = String(values[field.key]);
          const marker = "/storage/v1/object/public/portfolio-media/";
          const path = url.includes(marker) ? decodeURIComponent(url.split(marker)[1] || "") : "";
          if (path) {
            const response = await fetch("/api/admin/media", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path }) });
            const result = await response.json();
            if (!response.ok) { setError(result.error || "Could not remove image"); return; }
          }
          setValues((current) => ({ ...current, [field.key]: "" }));
        }}>Remove image</button></>}</> : <input id={`field-${field.key}`} type={field.type === "url" ? "url" : field.type === "date" ? "date" : field.type === "number" ? "number" : "text"} value={String(values[field.key] ?? "")} placeholder={field.placeholder || ""} onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))} />}
      </>}
    </div>)}
    {error && <div className="login-error" style={{ gridColumn: "1/-1" }}>{error}</div>}
    <div className="admin-form-footer"><span className="admin-toast" style={{ marginRight: "auto", alignSelf: "center" }}>{uploading ? "Image is uploading..." : "Changes save to Supabase."}</span><button type="button" className="admin-button" onClick={onClose}>Cancel</button><button className="admin-button primary" type="submit" disabled={busy || Boolean(uploading)}>{busy ? "Saving..." : "Save changes"}</button></div>
  </form></section></div>;
}
