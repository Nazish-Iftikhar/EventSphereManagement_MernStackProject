// /* eslint-disable no-unused-vars */
// import React, { useState, useEffect, useCallback, useRef } from "react";
// import axios from "axios";
// import "./assets/AdminExhibitors.css";

// const API_BASE = "http://localhost:3000/api";

// function AdminExhibitors() {
//   // ========== STATE INITIALIZATION ==========
//   const [allApps, setAllApps] = useState([]);
//   const [filtered, setFiltered] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [search, setSearch] = useState("");
//   const [statusFilter, setStatusFilter] = useState("all");
//   const [drawer, setDrawer] = useState(null);
//   const [deleteTarget, setDeleteTarget] = useState(null);
//   const [deleteLoading, setDeleteLoading] = useState(false);
//   const [actionLoading, setActionLoading] = useState({});
//   const [toast, setToast] = useState(null);

//   const toastTimer = useRef(null);

//   // ========== HELPER FUNCTIONS ==========
//   function formatDate(d) {
//     return d
//       ? new Date(d).toLocaleDateString("en-US", {
//           day: "numeric",
//           month: "short",
//           year: "numeric"
//         })
//       : "—";
//   }

//   function formatDateTime(d) {
//     return d
//       ? new Date(d).toLocaleString("en-US", {
//           day: "numeric",
//           month: "short",
//           year: "numeric",
//           hour: "2-digit",
//           minute: "2-digit"
//         })
//       : "—";
//   }

//   function showToast(msg, type = "success") {
//     clearTimeout(toastTimer.current);
//     setToast({ msg, type });
//     toastTimer.current = setTimeout(() => setToast(null), 3200);
//   }

//   function getStats() {
//     const total = allApps.length;
//     const approved = allApps.filter((a) => a.approved).length;
//     const pending = allApps.filter((a) => !a.approved).length;
//     return { total, approved, pending };
//   }

//   // ========== DATA FETCHING ==========
//   const fetchApps = useCallback(() => {
//     setLoading(true);
//     setError("");

//     axios
//       .get(`${API_BASE}/exhibitor/list`)
//       .then((response) => {
//         const data = response.data.data || [];
//         setAllApps(data);
//       })
//       .catch(() => setError("Failed to load applications. Please retry."))
//       .finally(() => setLoading(false));
//   }, []);

//   useEffect(() => {
//     fetchApps();
//   }, [fetchApps]);

//   // ========== FILTERING ==========
//   useEffect(() => {
//     let result = [...allApps];

//     // Filter by status
//     if (statusFilter === "pending") {
//       result = result.filter((a) => !a.approved);
//     }
//     if (statusFilter === "approved") {
//       result = result.filter((a) => a.approved);
//     }

//     // Filter by search query
//     const query = search.trim().toLowerCase();
//     if (query) {
//       result = result.filter(
//         (a) =>
//           a.companyName?.toLowerCase().includes(query) ||
//           a.contactEmail?.toLowerCase().includes(query) ||
//           a.expo?.title?.toLowerCase().includes(query) ||
//           a.user?.name?.toLowerCase().includes(query) ||
//           a.user?.email?.toLowerCase().includes(query)
//       );
//     }

//     setFiltered(result);
//   }, [search, statusFilter, allApps]);

//   // ========== ACTION HANDLERS ==========
//   async function handleApprove(id) {
//     setActionLoading((prev) => ({ ...prev, [id]: "approving" }));

//     try {
//       await axios.put(`${API_BASE}/exhibitor/update/${id}`, { approved: true });

//       setAllApps((prev) =>
//         prev.map((a) => (a._id === id ? { ...a, approved: true } : a))
//       );

//       if (drawer?._id === id) {
//         setDrawer((prev) => ({ ...prev, approved: true }));
//       }

//       showToast("Exhibitor approved!", "success");
//     } catch {
//       showToast("Failed to approve.", "error");
//     } finally {
//       setActionLoading((prev) => ({ ...prev, [id]: null }));
//     }
//   }

//   async function handleReject(id) {
//     setActionLoading((prev) => ({ ...prev, [id]: "rejecting" }));

//     try {
//       await axios.put(`${API_BASE}/exhibitor/update/${id}`, { approved: false });

//       setAllApps((prev) =>
//         prev.map((a) => (a._id === id ? { ...a, approved: false } : a))
//       );

//       if (drawer?._id === id) {
//         setDrawer((prev) => ({ ...prev, approved: false }));
//       }

//       showToast("Exhibitor rejected.", "warn");
//     } catch {
//       showToast("Failed to reject.", "error");
//     } finally {
//       setActionLoading((prev) => ({ ...prev, [id]: null }));
//     }
//   }

//   async function handleDelete() {
//     if (!deleteTarget) return;

//     setDeleteLoading(true);

//     try {
//       await axios.delete(`${API_BASE}/exhibitor/delete/${deleteTarget._id}`);

//       setAllApps((prev) => prev.filter((a) => a._id !== deleteTarget._id));

//       if (drawer?._id === deleteTarget._id) {
//         setDrawer(null);
//       }

//       setDeleteTarget(null);
//       showToast("Application deleted.", "warn");
//     } catch {
//       showToast("Failed to delete.", "error");
//     } finally {
//       setDeleteLoading(false);
//     }
//   }

//   function toggleDrawer(app) {
//     setDrawer((prev) => (prev?._id === app._id ? null : app));
//   }

//   function clearSearch() {
//     setSearch("");
//   }

//   // ========== SUB-COMPONENTS ==========
//   function StatusPill({ approved }) {
//     return approved ? (
//       <span className="ae-pill approved">
//         <i className="fa fa-check-circle" /> Approved
//       </span>
//     ) : (
//       <span className="ae-pill pending">
//         <i className="fa fa-clock-o" /> Pending
//       </span>
//     );
//   }

//   function InfoRow({ icon, label, val }) {
//     return (
//       <div className="ae-info-row">
//         <span className="ae-info-label">
//           <i className={`fa ${icon}`} /> {label}
//         </span>
//         <span className="ae-info-val">{val}</span>
//       </div>
//     );
//   }

//   function InfoRowLink({ icon, label, href, val }) {
//     return (
//       <div className="ae-info-row">
//         <span className="ae-info-label">
//           <i className={`fa ${icon}`} /> {label}
//         </span>
//         <a
//           href={href}
//           className="ae-info-link"
//           target="_blank"
//           rel="noopener noreferrer"
//         >
//           {val}
//         </a>
//       </div>
//     );
//   }

//   function Header() {
//     const stats = getStats();

//     return (
//       <>
//         <div className="ae-header">
//           <div>
//             <h2 className="ae-title">Exhibitor Applications</h2>
//             <p className="ae-subtitle">
//               Review, approve or reject exhibitor requests
//             </p>
//           </div>
//           <button
//             className="ae-refresh-btn"
//             onClick={fetchApps}
//             disabled={loading}
//           >
//             <i className={`fa fa-refresh${loading ? " fa-spin" : ""}`} /> Refresh
//           </button>
//         </div>

//         <div className="ae-stats">
//           <StatCard
//             icon="fa-file-text-o"
//             value={stats.total}
//             label="Total Applications"
//             color="blue"
//           />
//           <StatCard
//             icon="fa-clock-o"
//             value={stats.pending}
//             label="Pending Review"
//             color="amber"
//           />
//           <StatCard
//             icon="fa-check-circle"
//             value={stats.approved}
//             label="Approved"
//             color="green"
//           />
//         </div>
//       </>
//     );
//   }

//   function StatCard({ icon, value, label, color }) {
//     const colorClass = `ae-stat-${color}`;

//     return (
//       <div className={`ae-stat-card ${colorClass}`}>
//         <div className="ae-stat-icon">
//           <i className={`fa ${icon}`} />
//         </div>
//         <div>
//           <span className="ae-stat-val">{value}</span>
//           <span className="ae-stat-label">{label}</span>
//         </div>
//       </div>
//     );
//   }

//   function Filters() {
//     const stats = getStats();
//     const filters = [
//       { key: "all", label: `All (${stats.total})` },
//       { key: "pending", label: `Pending (${stats.pending})` },
//       { key: "approved", label: `Approved (${stats.approved})` }
//     ];

//     return (
//       <div className="ae-filters">
//         <div className="ae-search">
//           <i className="fa fa-search" />
//           <input
//             type="text"
//             placeholder="Search company, email, expo, applicant…"
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//           />
//           {search && (
//             <button className="ae-search-clear" onClick={clearSearch}>
//               <i className="fa fa-times" />
//             </button>
//           )}
//         </div>

//         <div className="ae-filter-tabs">
//           {filters.map(({ key, label }) => (
//             <FilterTab
//               key={key}
//               isActive={statusFilter === key}
//               onClick={() => setStatusFilter(key)}
//               label={label}
//             />
//           ))}
//         </div>
//       </div>
//     );
//   }

//   function FilterTab({ isActive, onClick, label }) {
//     return (
//       <button
//         className={`ae-filter-tab${isActive ? " active" : ""}`}
//         onClick={onClick}
//       >
//         {label}
//       </button>
//     );
//   }

//   function LoadingState() {
//     return (
//       <div className="ae-state-box">
//         <i className="fa fa-spinner fa-spin" />
//         <p>Loading applications…</p>
//       </div>
//     );
//   }

//   function ErrorState() {
//     return (
//       <div className="ae-error-banner">
//         <i className="fa fa-exclamation-circle" />
//         <span>{error}</span>
//         <button className="ae-retry-btn" onClick={fetchApps}>
//           <i className="fa fa-refresh" /> Retry
//         </button>
//       </div>
//     );
//   }

//   function EmptyState() {
//     const stats = getStats();

//     return (
//       <div className="ae-state-box">
//         <i className={search ? "fa fa-search" : "fa fa-inbox"} />
//         <p>
//           {search
//             ? `No results for "${search}"`
//             : `No ${statusFilter !== "all" ? statusFilter : ""} applications yet.`}
//         </p>
//         {search && (
//           <button className="ae-clear-btn" onClick={clearSearch}>
//             Clear search
//           </button>
//         )}
//       </div>
//     );
//   }

//   function ApplicationsTable() {
//     if (loading) return <LoadingState />;
//     if (error) return <ErrorState />;
//     if (filtered.length === 0) return <EmptyState />;

//     return (
//       <div className="ae-table-scroll">
//         <table className="ae-table">
//           <TableHeader />
//           <tbody>
//             {filtered.map((app, index) => (
//               <TableRow
//                 key={app._id}
//                 app={app}
//                 index={index}
//                 isActive={drawer?._id === app._id}
//                 onRowClick={toggleDrawer}
//                 onApprove={handleApprove}
//                 onReject={handleReject}
//                 onDelete={setDeleteTarget}
//                 actionLoading={actionLoading}
//                 formatDate={formatDate}
//                 StatusPill={StatusPill}
//               />
//             ))}
//           </tbody>
//         </table>
//       </div>
//     );
//   }

//   function TableHeader() {
//     return (
//       <thead>
//         <tr>
//           <th>#</th>
//           <th>Company</th>
//           <th>Applicant</th>
//           <th>Expo</th>
//           <th>Applied On</th>
//           <th>Status</th>
//           <th>Actions</th>
//         </tr>
//       </thead>
//     );
//   }

//   function TableRow({
//     app,
//     index,
//     isActive,
//     onRowClick,
//     onApprove,
//     onReject,
//     onDelete,
//     actionLoading,
//     formatDate,
//     StatusPill
//   }) {
//     const busy = actionLoading[app._id];

//     return (
//       <tr
//         className={`ae-row${isActive ? " active" : ""}`}
//         onClick={() => onRowClick(app)}
//       >
//         <td className="ae-col-num">{index + 1}</td>

//         <td>
//           <CompanyCell company={app} />
//         </td>

//         <td>
//           <ApplicantCell user={app.user} />
//         </td>

//         <td>
//           <ExpoCell expo={app.expo} formatDate={formatDate} />
//         </td>

//         <td className="ae-col-date">{formatDate(app.createdAt)}</td>

//         <td onClick={(e) => e.stopPropagation()}>
//           <StatusPill approved={app.approved} />
//         </td>

//         <td onClick={(e) => e.stopPropagation()}>
//           <ActionButtons
//             app={app}
//             busy={busy}
//             onApprove={onApprove}
//             onReject={onReject}
//             onDelete={onDelete}
//             onView={() => onRowClick(app)}
//             isActive={isActive}
//           />
//         </td>
//       </tr>
//     );
//   }

//   function CompanyCell({ company }) {
//     return (
//       <div className="ae-company-cell">
//         <div className="ae-company-avatar">
//           {company.logo && (
//             <img
//               src={company.logo}
//               alt=""
//               onError={(e) => (e.target.style.display = "none")}
//             />
//           )}
//           <span>{company.companyName?.[0]?.toUpperCase() || "C"}</span>
//         </div>
//         <div>
//           <div className="ae-company-name">{company.companyName}</div>
//           <div className="ae-company-email">{company.contactEmail}</div>
//         </div>
//       </div>
//     );
//   }

//   function ApplicantCell({ user }) {
//     return (
//       <>
//         <div className="ae-applicant-name">{user?.name || "—"}</div>
//         <div className="ae-applicant-email">{user?.email || "—"}</div>
//       </>
//     );
//   }

//   function ExpoCell({ expo, formatDate }) {
//     return (
//       <>
//         <div className="ae-expo-name">{expo?.title || "—"}</div>
//         {expo?.startDate && (
//           <div className="ae-expo-date">
//             {formatDate(expo.startDate)} – {formatDate(expo.endDate)}
//           </div>
//         )}
//       </>
//     );
//   }

//   function ActionButtons({
//     app,
//     busy,
//     onApprove,
//     onReject,
//     onDelete,
//     onView,
//     isActive
//   }) {
//     return (
//       <div className="ae-actions">
//         {!app.approved ? (
//           <button
//             className="ae-btn-approve"
//             onClick={() => onApprove(app._id)}
//             disabled={!!busy}
//           >
//             {busy === "approving" ? (
//               <i className="fa fa-spinner fa-spin" />
//             ) : (
//               <>
//                 <i className="fa fa-check" /> Approve
//               </>
//             )}
//           </button>
//         ) : (
//           <button
//             className="ae-btn-reject"
//             onClick={() => onReject(app._id)}
//             disabled={!!busy}
//           >
//             {busy === "rejecting" ? (
//               <i className="fa fa-spinner fa-spin" />
//             ) : (
//               <>
//                 <i className="fa fa-times" /> Reject
//               </>
//             )}
//           </button>
//         )}

//         <button
//           className="ae-btn-icon ae-icon-delete"
//           onClick={() => onDelete(app)}
//           disabled={!!busy}
//           title="Delete"
//         >
//           <i className="fa fa-trash" />
//         </button>

//         <button
//           className="ae-btn-icon ae-icon-view"
//           onClick={onView}
//           title="View details"
//         >
//           <i className={`fa fa-eye${isActive ? "" : "-slash"}`} />
//         </button>
//       </div>
//     );
//   }

//   function DetailDrawer() {
//     if (!drawer) return null;

//     return (
//       <div className="ae-drawer">
//         <DrawerHeader app={drawer} onClose={() => setDrawer(null)} />
//         <DrawerBody
//           app={drawer}
//           onApprove={handleApprove}
//           onReject={handleReject}
//           onDelete={setDeleteTarget}
//           actionLoading={actionLoading}
//           formatDate={formatDate}
//           formatDateTime={formatDateTime}
//           InfoRow={InfoRow}
//           InfoRowLink={InfoRowLink}
//           StatusPill={StatusPill}
//         />
//       </div>
//     );
//   }

//   function DrawerHeader({ app, onClose }) {
//     return (
//       <div className="ae-drawer-head">
//         <div className="ae-drawer-avatar">
//           {app.companyName?.[0]?.toUpperCase() || "C"}
//         </div>
//         <div className="ae-drawer-title-block">
//           <h3>{app.companyName}</h3>
//           <StatusPill approved={app.approved} />
//         </div>
//         <button className="ae-drawer-close" onClick={onClose}>
//           <i className="fa fa-times" />
//         </button>
//       </div>
//     );
//   }

//   function DrawerBody({
//     app,
//     onApprove,
//     onReject,
//     onDelete,
//     actionLoading,
//     formatDate,
//     formatDateTime,
//     // eslint-disable-next-line no-unused-vars
//     InfoRow,
//     // eslint-disable-next-line no-unused-vars
//     InfoRowLink,
//     // eslint-disable-next-line no-unused-vars
//     StatusPill
//   }) {
//     return (
//       <div className="ae-drawer-body">
//         <DrawerActions
//           app={app}
//           onApprove={onApprove}
//           onReject={onReject}
//           onDelete={onDelete}
//           actionLoading={actionLoading}
//         />

//         <InfoSection title="Company Info">
//           <InfoRow icon="fa-building" label="Company" val={app.companyName} />
//           <InfoRowLink
//             icon="fa-envelope"
//             label="Email"
//             href={`mailto:${app.contactEmail}`}
//             val={app.contactEmail}
//           />
//           {app.contactPhone && (
//             <InfoRowLink
//               icon="fa-phone"
//               label="Phone"
//               href={`tel:${app.contactPhone}`}
//               val={app.contactPhone}
//             />
//           )}
//           {app.logo && (
//             <InfoRowLink
//               icon="fa-image"
//               label="Logo"
//               href={app.logo}
//               val="View Logo ↗"
//             />
//           )}
//         </InfoSection>

//         {app.description && (
//           <InfoSection title="Description">
//             <p className="ae-desc">{app.description}</p>
//           </InfoSection>
//         )}

//         {app.products?.length > 0 && (
//           <InfoSection title="Products / Services">
//             <div className="ae-tags">
//               {app.products.map((product, index) => (
//                 <span key={index} className="ae-tag">
//                   {product}
//                 </span>
//               ))}
//             </div>
//           </InfoSection>
//         )}

//         <InfoSection title="Applicant">
//           <InfoRow icon="fa-user" label="Name" val={app.user?.name || "—"} />
//           <InfoRowLink
//             icon="fa-envelope"
//             label="Email"
//             href={`mailto:${app.user?.email}`}
//             val={app.user?.email || "—"}
//           />
//           <InfoRow
//             icon="fa-calendar"
//             label="Applied"
//             val={formatDateTime(app.createdAt)}
//           />
//         </InfoSection>

//         {app.expo && (
//           <InfoSection title="Expo Event">
//             <ExpoChip expo={app.expo} formatDate={formatDate} />
//           </InfoSection>
//         )}
//       </div>
//     );
//   }

//   function DrawerActions({ app, onApprove, onReject, onDelete, actionLoading }) {
//     return (
//       <div className="ae-drawer-actions">
//         {!app.approved ? (
//           <button
//             className="ae-btn-approve ae-btn-full"
//             onClick={() => onApprove(app._id)}
//             disabled={!!actionLoading[app._id]}
//           >
//             {actionLoading[app._id] === "approving" ? (
//               <>
//                 <i className="fa fa-spinner fa-spin" /> Approving…
//               </>
//             ) : (
//               <>
//                 <i className="fa fa-check" /> Approve Exhibitor
//               </>
//             )}
//           </button>
//         ) : (
//           <button
//             className="ae-btn-reject ae-btn-full"
//             onClick={() => onReject(app._id)}
//             disabled={!!actionLoading[app._id]}
//           >
//             {actionLoading[app._id] === "rejecting" ? (
//               <>
//                 <i className="fa fa-spinner fa-spin" /> Revoking…
//               </>
//             ) : (
//               <>
//                 <i className="fa fa-times" /> Revoke Approval
//               </>
//             )}
//           </button>
//         )}

//         <button
//           className="ae-btn-delete-outline"
//           onClick={() => onDelete(app)}
//         >
//           <i className="fa fa-trash" /> Delete
//         </button>
//       </div>
//     );
//   }

//   function InfoSection({ title, children }) {
//     return (
//       <div className="ae-section">
//         <div className="ae-section-title">{title}</div>
//         <div className="ae-info-grid">{children}</div>
//       </div>
//     );
//   }

//   function ExpoChip({ expo, formatDate }) {
//     return (
//       <div className="ae-expo-chip">
//         <div className="ae-expo-chip-icon">
//           <i className="fa fa-calendar" />
//         </div>
//         <div>
//           <div className="ae-expo-chip-title">{expo.title}</div>
//           {expo.location && (
//             <div className="ae-expo-chip-sub">
//               <i className="fa fa-map-marker" /> {expo.location}
//               {expo.startDate && (
//                 <>
//                   &nbsp;·&nbsp;{formatDate(expo.startDate)} –{" "}
//                   {formatDate(expo.endDate)}
//                 </>
//               )}
//             </div>
//           )}
//         </div>
//       </div>
//     );
//   }

//   function DeleteModal() {
//     if (!deleteTarget) return null;

//     return (
//       <div
//         className="ae-modal-overlay"
//         onClick={(e) => e.target === e.currentTarget && setDeleteTarget(null)}
//       >
//         <div className="ae-modal">
//           <div className="ae-modal-icon">
//             <i className="fa fa-trash" />
//           </div>
//           <h3>Delete Application?</h3>
//           <p>
//             You're about to permanently delete the application from{" "}
//             <strong>{deleteTarget.companyName}</strong>. This cannot be undone.
//           </p>
//           <div className="ae-modal-btns">
//             <button
//               className="ae-modal-cancel"
//               onClick={() => setDeleteTarget(null)}
//               disabled={deleteLoading}
//             >
//               Cancel
//             </button>
//             <button
//               className="ae-modal-confirm"
//               onClick={handleDelete}
//               disabled={deleteLoading}
//             >
//               {deleteLoading ? (
//                 <>
//                   <i className="fa fa-spinner fa-spin" /> Deleting…
//                 </>
//               ) : (
//                 <>
//                   <i className="fa fa-trash" /> Yes, Delete
//                 </>
//               )}
//             </button>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   function Toast() {
//     if (!toast) return null;

//     return (
//       <div className={`ae-toast ae-toast-${toast.type}`}>
//         <i
//           className={`fa ${
//             toast.type === "success"
//               ? "fa-check-circle"
//               : toast.type === "warn"
//               ? "fa-exclamation-triangle"
//               : "fa-times-circle"
//           }`}
//         />
//         {toast.msg}
//       </div>
//     );
//   }

//   // ========== MAIN RENDER ==========
//   return (
//     <div className="ae-wrap">
//       <Header />
//       <Filters />

//       <div className={`ae-layout${drawer ? " drawer-open" : ""}`}>
//         <div className="ae-table-panel">
//           <ApplicationsTable />
//         </div>

//         <DetailDrawer />
//       </div>

//       <DeleteModal />
//       <Toast />
//     </div>
//   );
// }

// export default AdminExhibitors;
/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useCallback, useRef } from "react";
import axios from "axios";
import "./assets/AdminExhibitors.css";

const API_BASE = "http://localhost:3000/api";

// ============================================================
// HELPER FUNCTIONS — outside component
// ============================================================
function formatDate(d) {
  return d
    ? new Date(d).toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";
}

function formatDateTime(d) {
  return d
    ? new Date(d).toLocaleString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";
}

// ============================================================
// PURE / DISPLAY COMPONENTS — outside component (fixes the bug)
// ============================================================
function StatusPill({ approved, hasBooth }) {
  // If approved is strictly false, it's rejected
  if (approved === false) {
    return (
      <span className="ae-pill rejected" style={{ background: "rgba(244, 73, 73, 0.1)", color: "#f44949", borderColor: "rgba(244, 73, 73, 0.25)" }}>
        <i className="fa fa-times-circle" /> Rejected
      </span>
    );
  }
  // If approved is strictly true, it's approved
  if (approved === true) {
    if (hasBooth) {
      return (
        <span className="ae-pill approved" style={{ background: "rgba(34,197,94,0.15)" }}>
          <i className="fa fa-check-circle" /> Approved
        </span>
      );
    }
    return (
      <span className="ae-pill approved">
        <i className="fa fa-check-circle" /> Approved
      </span>
    );
  }
  // If approved is null or undefined, it's pending
  return (
    <span className="ae-pill pending">
      <i className="fa fa-clock-o" /> Pending
    </span>
  );
}

function BoothPill({ booth }) {
  if (!booth) return null;
  const boothNumber = booth.boothNumber || booth;
  return (
    <span
      className="ae-pill approved"
      style={{
        background: "rgba(59,130,246,0.1)",
        color: "#3b82f6",
        borderColor: "rgba(59,130,246,0.25)",
      }}
    >
      <i className="fa fa-map-marker" /> {boothNumber}
    </span>
  );
}

function InfoRow({ icon, label, val }) {
  return (
    <div className="ae-info-row">
      <span className="ae-info-label">
        <i className={`fa ${icon}`} /> {label}
      </span>
      <span className="ae-info-val">{val}</span>
    </div>
  );
}

function InfoRowLink({ icon, label, href, val }) {
  return (
    <div className="ae-info-row">
      <span className="ae-info-label">
        <i className={`fa ${icon}`} /> {label}
      </span>
      <a href={href} className="ae-info-link" target="_blank" rel="noopener noreferrer">
        {val}
      </a>
    </div>
  );
}

function StatCard({ icon, value, label, color }) {
  return (
    <div className={`ae-stat-card ae-stat-${color}`}>
      <div className="ae-stat-icon">
        <i className={`fa ${icon}`} />
      </div>
      <div>
        <span className="ae-stat-val">{value}</span>
        <span className="ae-stat-label">{label}</span>
      </div>
    </div>
  );
}

function FilterTab({ isActive, onClick, label }) {
  return (
    <button
      className={`ae-filter-tab${isActive ? " active" : ""}`}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

function LoadingState() {
  return (
    <div className="ae-state-box">
      <i className="fa fa-spinner fa-spin" />
      <p>Loading applications…</p>
    </div>
  );
}

function ErrorState({ error, onRetry }) {
  return (
    <div className="ae-error-banner">
      <i className="fa fa-exclamation-circle" />
      <span>{error}</span>
      <button className="ae-retry-btn" onClick={onRetry}>
        <i className="fa fa-refresh" /> Retry
      </button>
    </div>
  );
}

function EmptyState({ search, statusFilter, onClear }) {
  return (
    <div className="ae-state-box">
      <i className={search ? "fa fa-search" : "fa fa-inbox"} />
      <p>
        {search
          ? `No results for "${search}"`
          : `No ${statusFilter !== "all" ? statusFilter : ""} applications yet.`}
      </p>
      {search && (
        <button className="ae-clear-btn" onClick={onClear}>
          Clear search
        </button>
      )}
    </div>
  );
}

function CompanyCell({ company }) {
  return (
    <div className="ae-company-cell">
      <div className="ae-company-avatar">
        {company.logo && (
          <img
            src={company.logo}
            alt=""
            onError={(e) => (e.target.style.display = "none")}
          />
        )}
        <span>{company.companyName?.[0]?.toUpperCase() || "C"}</span>
      </div>
      <div>
        <div className="ae-company-name">{company.companyName}</div>
        <div className="ae-company-email">{company.contactEmail}</div>
      </div>
    </div>
  );
}

function ApplicantCell({ user }) {
  return (
    <>
      <div className="ae-applicant-name">{user?.name || "—"}</div>
      <div className="ae-applicant-email">{user?.email || "—"}</div>
    </>
  );
}

function ExpoCell({ expo }) {
  return (
    <>
      <div className="ae-expo-name">{expo?.title || "—"}</div>
      {expo?.startDate && (
        <div className="ae-expo-date">
          {formatDate(expo.startDate)} – {formatDate(expo.endDate)}
        </div>
      )}
    </>
  );
}

function ActionButtons({ app, busy, onApprove, onReject, onAssignBooth, onRemoveBooth, onDelete, onView }) {
  // If rejected, show different UI
  if (app.approved === false) {
    return (
      <div className="ae-actions">
        <button
          className="ae-btn-approve"
          onClick={() => onApprove(app._id)}
          disabled={!!busy}
          title="Approve"
        >
          {busy === "approving" ? (
            <i className="fa fa-spinner fa-spin" />
          ) : (
            <><i className="fa fa-check" /> Approve</>
          )}
        </button>
        <button
          className="ae-btn-icon ae-icon-delete"
          onClick={() => onDelete(app)}
          disabled={!!busy}
          title="Delete"
        >
          <i className="fa fa-trash" />
        </button>
        <button
          className="ae-btn-icon ae-icon-view"
          onClick={() => onView(app._id)}
          title="View details"
        >
          <i className="fa fa-eye" />
        </button>
      </div>
    );
  }

  // For approved applications
  if (app.approved === true) {
    return (
      <div className="ae-actions">
        {!app.booth ? (
          <button
            className="ae-btn-approve"
            style={{ background: "rgba(59,130,246,0.08)", borderColor: "rgba(59,130,246,0.35)", color: "#3b82f6" }}
            onClick={() => onAssignBooth(app)}
            disabled={!!busy}
            title="Assign Booth"
          >
            {busy === "assigningBooth" ? (
              <i className="fa fa-spinner fa-spin" />
            ) : (
              <i className="fa fa-map-marker" />
            )}
          </button>
        ) : (
          <button
            className="ae-btn-reject"
            onClick={() => onRemoveBooth(app._id, app.booth._id || app.booth)}
            disabled={!!busy}
            title="Remove Booth"
          >
            {busy === "removingBooth" ? (
              <i className="fa fa-spinner fa-spin" />
            ) : (
              <i className="fa fa-times" />
            )}
          </button>
        )}
        <button
          className="ae-btn-reject"
          onClick={() => onReject(app._id)}
          disabled={!!busy}
          title="Reject"
        >
          {busy === "rejecting" ? (
            <i className="fa fa-spinner fa-spin" />
          ) : (
            <><i className="fa fa-times" /> Reject</>
          )}
        </button>
        <button
          className="ae-btn-icon ae-icon-delete"
          onClick={() => onDelete(app)}
          disabled={!!busy}
          title="Delete"
        >
          <i className="fa fa-trash" />
        </button>
        <button
          className="ae-btn-icon ae-icon-view"
          onClick={() => onView(app._id)}
          title="View details"
        >
          <i className="fa fa-eye" />
        </button>
      </div>
    );
  }

  // For pending applications (approved is null or undefined) - show both Approve and Reject
  return (
    <div className="ae-actions">
      <button
        className="ae-btn-approve"
        onClick={() => onApprove(app._id)}
        disabled={!!busy}
        title="Approve"
      >
        {busy === "approving" ? (
          <i className="fa fa-spinner fa-spin" />
        ) : (
          <><i className="fa fa-check" /> Approve</>
        )}
      </button>
      <button
        className="ae-btn-reject"
        onClick={() => onReject(app._id)}
        disabled={!!busy}
        title="Reject"
      >
        {busy === "rejecting" ? (
          <i className="fa fa-spinner fa-spin" />
        ) : (
          <><i className="fa fa-times" /> Reject</>
        )}
      </button>
      <button
        className="ae-btn-icon ae-icon-delete"
        onClick={() => onDelete(app)}
        disabled={!!busy}
        title="Delete"
      >
        <i className="fa fa-trash" />
      </button>
      <button
        className="ae-btn-icon ae-icon-view"
        onClick={() => onView(app._id)}
        title="View details"
      >
        <i className="fa fa-eye" />
      </button>
    </div>
  );
}

function TableHeader() {
  return (
    <thead>
      <tr>
        <th>#</th>
        <th>Company</th>
        <th>Applicant</th>
        <th>Expo</th>
        <th>Applied On</th>
        <th>Status</th>
        <th><i className="fa fa-map-marker" title="Booth Location" /></th>
        <th>Actions</th>
      </tr>
    </thead>
  );
}

function TableRow({ app, index, onView, onApprove, onReject, onAssignBooth, onRemoveBooth, onDelete, actionLoading }) {
  const busy = actionLoading[app._id];
  return (
    <tr className="ae-row">
      <td className="ae-col-num">{index + 1}</td>
      <td><CompanyCell company={app} /></td>
      <td><ApplicantCell user={app.user} /></td>
      <td><ExpoCell expo={app.expo} /></td>
      <td className="ae-col-date">{formatDate(app.createdAt)}</td>
      <td><StatusPill approved={app.approved} hasBooth={!!app.booth} /></td>
      <td><BoothPill booth={app.booth} /></td>
      <td>
        <ActionButtons
          app={app}
          busy={busy}
          onApprove={onApprove}
          onReject={onReject}
          onAssignBooth={onAssignBooth}
          onRemoveBooth={onRemoveBooth}
          onDelete={onDelete}
          onView={onView}
        />
      </td>
    </tr>
  );
}

function InfoSection({ title, children }) {
  return (
    <div className="ae-view-modal-section">
      <div className="ae-view-modal-section-title">{title}</div>
      <div className="ae-view-modal-info-grid">{children}</div>
    </div>
  );
}

function ExpoChip({ expo }) {
  return (
    <div className="ae-view-modal-expo-chip">
      <div className="ae-view-modal-expo-chip-icon">
        <i className="fa fa-calendar" />
      </div>
      <div>
        <div className="ae-view-modal-expo-chip-title">{expo.title}</div>
        {expo.location && (
          <div className="ae-view-modal-expo-chip-sub">
            <i className="fa fa-map-marker" /> {expo.location}
            {expo.startDate && (
              <>&nbsp;·&nbsp;{formatDate(expo.startDate)} – {formatDate(expo.endDate)}</>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ViewModalActions({ app, onApprove, onReject, onAssignBooth, onRemoveBooth, onDelete, onClose, actionLoading }) {
  // If rejected, show approve button only
  if (app.approved === false) {
    return (
      <div className="ae-view-modal-actions">
        <button
          className="ae-view-modal-btn-approve"
          onClick={() => onApprove(app._id)}
          disabled={!!actionLoading[app._id]}
        >
          {actionLoading[app._id] === "approving" ? (
            <><i className="fa fa-spinner fa-spin" /> Approving…</>
          ) : (
            <><i className="fa fa-check" /> Approve Exhibitor</>
          )}
        </button>
        <button
          className="ae-view-modal-btn-delete"
          onClick={() => { onDelete(app); onClose(); }}
        >
          <i className="fa fa-trash" /> Delete
        </button>
      </div>
    );
  }

  // For approved applications
  if (app.approved === true) {
    return (
      <div className="ae-view-modal-actions">
        {!app.booth ? (
          <button
            className="ae-view-modal-btn-assign"
            onClick={() => onAssignBooth(app)}
            disabled={!!actionLoading[app._id]}
          >
            {actionLoading[app._id] === "assigningBooth" ? (
              <><i className="fa fa-spinner fa-spin" /> Assigning…</>
            ) : (
              <><i className="fa fa-map-marker" /> Assign Booth</>
            )}
          </button>
        ) : (
          <button
            className="ae-view-modal-btn-remove"
            onClick={() => onRemoveBooth(app._id, app.booth._id || app.booth)}
            disabled={!!actionLoading[app._id]}
          >
            {actionLoading[app._id] === "removingBooth" ? (
              <><i className="fa fa-spinner fa-spin" /> Removing…</>
            ) : (
              <><i className="fa fa-times" /> Remove Booth</>
            )}
          </button>
        )}
        <button
          className="ae-view-modal-btn-reject"
          onClick={() => onReject(app._id)}
          disabled={!!actionLoading[app._id]}
        >
          {actionLoading[app._id] === "rejecting" ? (
            <><i className="fa fa-spinner fa-spin" /> Rejecting…</>
          ) : (
            <><i className="fa fa-times" /> Reject Exhibitor</>
          )}
        </button>
        <button
          className="ae-view-modal-btn-delete"
          onClick={() => { onDelete(app); onClose(); }}
        >
          <i className="fa fa-trash" /> Delete
        </button>
      </div>
    );
  }

  // For pending applications - show both Approve and Reject
  return (
    <div className="ae-view-modal-actions">
      <button
        className="ae-view-modal-btn-approve"
        onClick={() => onApprove(app._id)}
        disabled={!!actionLoading[app._id]}
      >
        {actionLoading[app._id] === "approving" ? (
          <><i className="fa fa-spinner fa-spin" /> Approving…</>
        ) : (
          <><i className="fa fa-check" /> Approve Exhibitor</>
        )}
      </button>
      <button
        className="ae-view-modal-btn-reject"
        onClick={() => onReject(app._id)}
        disabled={!!actionLoading[app._id]}
      >
        {actionLoading[app._id] === "rejecting" ? (
          <><i className="fa fa-spinner fa-spin" /> Rejecting…</>
        ) : (
          <><i className="fa fa-times" /> Reject Exhibitor</>
        )}
      </button>
      <button
        className="ae-view-modal-btn-delete"
        onClick={() => { onDelete(app); onClose(); }}
      >
        <i className="fa fa-trash" /> Delete
      </button>
    </div>
  );
}

// ViewDetailsModal receives the live app object derived from allApps by ID — never stale
function ViewDetailsModal({ app, onClose, onApprove, onReject, onAssignBooth, onRemoveBooth, onDelete, actionLoading }) {
  if (!app) return null;

  return (
    <div
      className="ae-modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="ae-view-modal">
        {/* Header */}
        <div className="ae-view-modal-header">
          <div className="ae-view-modal-avatar" style={{ width: "48px", height: "48px", minWidth: "48px" }}>
            {app.logo ? (
              <img 
                src={app.logo} 
                alt={app.companyName}
                style={{ 
                  width: "100%", 
                  height: "100%", 
                  objectFit: "cover",
                  borderRadius: "10px"
                }}
                onError={(e) => {
                  e.target.style.display = "none";
                  e.target.parentElement.innerHTML = app.companyName?.[0]?.toUpperCase() || "C";
                }}
              />
            ) : (
              app.companyName?.[0]?.toUpperCase() || "C"
            )}
          </div>
          <div className="ae-view-modal-title-block">
            <h2>{app.companyName}</h2>
            <div className="ae-view-modal-status">
              <StatusPill approved={app.approved} hasBooth={!!app.booth} />
              {app.booth && <BoothPill booth={app.booth} />}
            </div>
          </div>
          <button className="ae-view-modal-close" onClick={onClose}>
            <i className="fa fa-times" />
          </button>
        </div>

        {/* Body */}
        <div className="ae-view-modal-body">
          <ViewModalActions
            app={app}
            onApprove={onApprove}
            onReject={onReject}
            onAssignBooth={onAssignBooth}
            onRemoveBooth={onRemoveBooth}
            onDelete={onDelete}
            onClose={onClose}
            actionLoading={actionLoading}
          />

          <div className="ae-view-modal-sections">
            {/* Company Info */}
            <InfoSection title="Company Info">
              <InfoRow icon="fa-building" label="Company" val={app.companyName || "—"} />
              <InfoRowLink
                icon="fa-envelope"
                label="Email"
                href={`mailto:${app.contactEmail}`}
                val={app.contactEmail || "—"}
              />
              {app.contactPhone && (
                <InfoRowLink
                  icon="fa-phone"
                  label="Phone"
                  href={`tel:${app.contactPhone}`}
                  val={app.contactPhone}
                />
              )}
              {app.website && (
                <InfoRowLink
                  icon="fa-globe"
                  label="Website"
                  href={app.website}
                  val={app.website}
                />
              )}
              {app.logo && (
                <InfoRowLink icon="fa-image" label="Logo" href={app.logo} val="View Logo ↗" />
              )}
            </InfoSection>

            {/* Description */}
            {app.description && (
              <InfoSection title="Description">
                <p className="ae-view-modal-desc">{app.description}</p>
              </InfoSection>
            )}

            {/* Products */}
            {app.products?.length > 0 && (
              <InfoSection title="Products / Services">
                <div className="ae-view-modal-tags">
                  {app.products.map((product, i) => (
                    <span key={i} className="ae-view-modal-tag">{product}</span>
                  ))}
                </div>
              </InfoSection>
            )}

            {/* Applicant */}
            <InfoSection title="Applicant">
              <InfoRow icon="fa-user" label="Name" val={app.user?.name || "—"} />
              <InfoRowLink
                icon="fa-envelope"
                label="Email"
                href={`mailto:${app.user?.email}`}
                val={app.user?.email || "—"}
              />
              {app.user?.phone && (
                <InfoRowLink
                  icon="fa-phone"
                  label="Phone"
                  href={`tel:${app.user.phone}`}
                  val={app.user.phone}
                />
              )}
              <InfoRow icon="fa-calendar" label="Applied On" val={formatDateTime(app.createdAt)} />
            </InfoSection>

            {/* Booth Info */}
            {app.booth && (
              <InfoSection title="Booth Assignment">
                <InfoRow icon="fa-map-marker" label="Booth #" val={app.booth.boothNumber || app.booth} />
                {app.booth.size && <InfoRow icon="fa-expand" label="Size" val={app.booth.size} />}
                {app.booth.location && <InfoRow icon="fa-map" label="Location" val={app.booth.location} />}
              </InfoSection>
            )}

            {/* Expo */}
            {app.expo && (
              <InfoSection title="Expo Event">
                <ExpoChip expo={app.expo} />
              </InfoSection>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function BoothAssignmentModal({ show, app, booths, selectedBooth, onSelectBooth, onConfirm, onCancel, assigning }) {
  if (!show || !app) return null;
  const availableBooths = booths.filter((b) => b.status === "available");

  return (
    <div
      className="ae-modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div className="ae-modal" style={{ maxWidth: "450px" }}>
        <div className="ae-modal-icon">
          <i className="fa fa-map-marker" style={{ color: "#3b82f6" }} />
        </div>
        <h3>Assign Booth to {app.companyName}</h3>
        <p>Select an available booth for this exhibitor</p>

        <div style={{ margin: "24px 0" }}>
          <label style={{ display: "block", textAlign: "left", marginBottom: "8px", fontWeight: 600, fontSize: "13px", color: "#6a6b7c" }}>
            Available Booths
          </label>
          <select
            value={selectedBooth}
            onChange={(e) => onSelectBooth(e.target.value)}
            style={{ width: "100%", padding: "12px 16px", borderRadius: "10px", border: "1.5px solid #e5e5e5", fontSize: "14px", fontFamily: "inherit", outline: "none", cursor: "pointer" }}
          >
            <option value="">Select a booth</option>
            {availableBooths.map((booth) => (
              <option key={booth._id} value={booth._id}>
                Booth #{booth.boothNumber} — {booth.size || "Standard"} ({booth.location || "Location TBD"})
              </option>
            ))}
          </select>
          {availableBooths.length === 0 && (
            <p style={{ color: "#f44949", fontSize: "13px", marginTop: "8px" }}>
              No available booths for this expo
            </p>
          )}
        </div>

        <div className="ae-modal-btns">
          <button className="ae-modal-cancel" onClick={onCancel} disabled={assigning}>Cancel</button>
          <button
            className="ae-modal-confirm"
            onClick={onConfirm}
            disabled={!selectedBooth || assigning || availableBooths.length === 0}
            style={{ background: "linear-gradient(to right, #3b82f6, #2563eb)" }}
          >
            {assigning ? (
              <><i className="fa fa-spinner fa-spin" /> Assigning…</>
            ) : (
              <><i className="fa fa-check" /> Assign Booth</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function DeleteModal({ deleteTarget, deleteLoading, onConfirm, onCancel }) {
  if (!deleteTarget) return null;
  return (
    <div
      className="ae-modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div className="ae-modal">
        <div className="ae-modal-icon">
          <i className="fa fa-trash" />
        </div>
        <h3>Delete Application?</h3>
        <p>
          You're about to permanently delete the application from{" "}
          <strong>{deleteTarget.companyName}</strong>. This cannot be undone.
        </p>
        <div className="ae-modal-btns">
          <button className="ae-modal-cancel" onClick={onCancel} disabled={deleteLoading}>Cancel</button>
          <button className="ae-modal-confirm" onClick={onConfirm} disabled={deleteLoading}>
            {deleteLoading ? (
              <><i className="fa fa-spinner fa-spin" /> Deleting…</>
            ) : (
              <><i className="fa fa-trash" /> Yes, Delete</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function AppToast({ toast }) {
  if (!toast) return null;
  return (
    <div className={`ae-toast ae-toast-${toast.type}`}>
      <i className={`fa ${toast.type === "success" ? "fa-check-circle" : toast.type === "warn" ? "fa-exclamation-triangle" : "fa-times-circle"}`} />
      {toast.msg}
    </div>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================
function AdminExhibitors() {
  const [allApps, setAllApps] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [booths, setBooths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Store only the ID — derive the live app object from allApps to avoid stale data
  const [viewModalId, setViewModalId] = useState(null);
  const viewModal = allApps.find((a) => a._id === viewModalId) || null;

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState({});
  const [toast, setToast] = useState(null);
  const [showBoothModal, setShowBoothModal] = useState(false);
  const [selectedAppForBooth, setSelectedAppForBooth] = useState(null);
  const [selectedBooth, setSelectedBooth] = useState("");
  const [assigningBooth, setAssigningBooth] = useState(false);

  const toastTimer = useRef(null);

  function showToast(msg, type = "success") {
    clearTimeout(toastTimer.current);
    setToast({ msg, type });
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }

  function getStats() {
    const total = allApps.length;
    const approved = allApps.filter((a) => a.approved === true).length;
    const rejected = allApps.filter((a) => a.approved === false).length;
    const pending = allApps.filter((a) => a.approved === undefined || a.approved === null).length;
    const withBooth = allApps.filter((a) => a.booth).length;
    return { total, approved, rejected, pending, withBooth };
  }

  // ========== DATA FETCHING ==========
  const fetchApps = useCallback(() => {
    setLoading(true);
    setError("");
    axios
      .get(`${API_BASE}/exhibitor/list`)
      .then((res) => setAllApps(res.data.data || []))
      .catch(() => setError("Failed to load applications. Please retry."))
      .finally(() => setLoading(false));
  }, []);

  const fetchBooths = useCallback((expoId) => {
    if (!expoId) return;
    axios
      .get(`${API_BASE}/booth/list?expo=${expoId}`)
      .then((res) => setBooths((res.data.data || []).filter((b) => b.status === "available")))
      .catch(() => showToast("Failed to load available booths", "error"));
  }, []);

  useEffect(() => { fetchApps(); }, [fetchApps]);

  // ========== FILTERING ==========
  useEffect(() => {
    let result = [...allApps];
    if (statusFilter === "pending")      result = result.filter((a) => a.approved === undefined || a.approved === null);
    if (statusFilter === "approved")     result = result.filter((a) => a.approved === true);
    if (statusFilter === "rejected")     result = result.filter((a) => a.approved === false);
    if (statusFilter === "withBooth")    result = result.filter((a) => a.booth);
    if (statusFilter === "withoutBooth") result = result.filter((a) => a.approved === true && !a.booth);

    const query = search.trim().toLowerCase();
    if (query) {
      result = result.filter(
        (a) =>
          a.companyName?.toLowerCase().includes(query) ||
          a.contactEmail?.toLowerCase().includes(query) ||
          a.expo?.title?.toLowerCase().includes(query) ||
          a.user?.name?.toLowerCase().includes(query) ||
          a.user?.email?.toLowerCase().includes(query)
      );
    }
    setFiltered(result);
  }, [search, statusFilter, allApps]);

  // ========== ACTION HANDLERS ==========
  async function handleApprove(id) {
    setActionLoading((prev) => ({ ...prev, [id]: "approving" }));
    try {
      await axios.put(`${API_BASE}/exhibitor/update/${id}`, { approved: true });
      setAllApps((prev) => prev.map((a) => (a._id === id ? { ...a, approved: true } : a)));
      showToast("Exhibitor approved! Now you can assign a booth.", "success");
    } catch {
      showToast("Failed to approve.", "error");
    } finally {
      setActionLoading((prev) => ({ ...prev, [id]: null }));
    }
  }

  async function handleReject(id) {
    setActionLoading((prev) => ({ ...prev, [id]: "rejecting" }));
    try {
      await axios.put(`${API_BASE}/exhibitor/update/${id}`, { approved: false });
      setAllApps((prev) => prev.map((a) => (a._id === id ? { ...a, approved: false } : a)));
      showToast("Exhibitor rejected.", "warn");
    } catch {
      showToast("Failed to reject.", "error");
    } finally {
      setActionLoading((prev) => ({ ...prev, [id]: null }));
    }
  }

  function openBoothModal(app) {
    setSelectedAppForBooth(app);
    fetchBooths(app.expo?._id);
    setSelectedBooth("");
    setShowBoothModal(true);
  }

  async function handleAssignBooth() {
    if (!selectedAppForBooth || !selectedBooth) {
      showToast("Please select a booth", "error");
      return;
    }
    setAssigningBooth(true);
    try {
      await axios.put(`${API_BASE}/exhibitor/update/${selectedAppForBooth._id}`, { booth: selectedBooth });
      await axios.put(`${API_BASE}/booth/update/${selectedBooth}`, { status: "occupied" });
      const found = booths.find((b) => b._id === selectedBooth);
      const boothObj = {
        _id: selectedBooth,
        boothNumber: found?.boothNumber,
        size: found?.size,
        location: found?.location,
      };
      setAllApps((prev) =>
        prev.map((a) => a._id === selectedAppForBooth._id ? { ...a, booth: boothObj } : a)
      );
      showToast(`Booth assigned to ${selectedAppForBooth.companyName}`, "success");
      setShowBoothModal(false);
      setSelectedAppForBooth(null);
    } catch {
      showToast("Failed to assign booth", "error");
    } finally {
      setAssigningBooth(false);
    }
  }

  async function handleRemoveBooth(appId, boothId) {
    if (!appId || !boothId) return;
    setActionLoading((prev) => ({ ...prev, [appId]: "removingBooth" }));
    try {
      await axios.put(`${API_BASE}/exhibitor/update/${appId}`, { booth: null });
      await axios.put(`${API_BASE}/booth/update/${boothId}`, { status: "available" });
      setAllApps((prev) => prev.map((a) => a._id === appId ? { ...a, booth: null } : a));
      showToast("Booth assignment removed", "success");
    } catch {
      showToast("Failed to remove booth assignment", "error");
    } finally {
      setActionLoading((prev) => ({ ...prev, [appId]: null }));
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      if (deleteTarget.booth) {
        await axios.put(`${API_BASE}/booth/update/${deleteTarget.booth._id || deleteTarget.booth}`, { status: "available" });
      }
      await axios.delete(`${API_BASE}/exhibitor/delete/${deleteTarget._id}`);
      setAllApps((prev) => prev.filter((a) => a._id !== deleteTarget._id));
      if (viewModalId === deleteTarget._id) setViewModalId(null);
      setDeleteTarget(null);
      showToast("Application deleted.", "warn");
    } catch {
      showToast("Failed to delete.", "error");
    } finally {
      setDeleteLoading(false);
    }
  }

  function clearSearch() { setSearch(""); }

  const stats = getStats();
  const filters = [
    { key: "all",          label: `All (${stats.total})` },
    { key: "pending",      label: `Pending (${stats.pending})` },
    { key: "approved",     label: `Approved (${stats.approved})` },
    { key: "rejected",     label: `Rejected (${stats.rejected})` },
    { key: "withBooth",    label: `With Booth (${stats.withBooth})` },
    { key: "withoutBooth", label: `Need Booth (${stats.approved - stats.withBooth})` },
  ];

  // ========== RENDER ==========
  return (
    <div className="ae-wrap">
      {/* Header */}
      <div className="ae-header">
        <div>
          <h2 className="ae-title">Exhibitor Applications</h2>
          <p className="ae-subtitle">Review, approve and assign booths to exhibitors</p>
        </div>
        <button className="ae-refresh-btn" onClick={fetchApps} disabled={loading}>
          <i className={`fa fa-refresh${loading ? " fa-spin" : ""}`} /> Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="ae-stats">
        <StatCard icon="fa-file-text-o"  value={stats.total}     label="Total Applications" color="blue"   />
        <StatCard icon="fa-clock-o"      value={stats.pending}   label="Pending Review"     color="amber"  />
        <StatCard icon="fa-check-circle" value={stats.approved}  label="Approved"           color="green"  />
        <StatCard icon="fa-times-circle" value={stats.rejected}  label="Rejected"           color="red"    />
        <StatCard icon="fa-map-marker"   value={stats.withBooth} label="With Booth"         color="purple" />
      </div>

      {/* Search + Filters */}
      <div className="ae-filters">
        <div className="ae-search">
          <i className="fa fa-search" />
          <input
            type="text"
            placeholder="Search company, email, expo, applicant…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="ae-search-clear" onClick={clearSearch}>
              <i className="fa fa-times" />
            </button>
          )}
        </div>
        <div className="ae-filter-tabs">
          {filters.map(({ key, label }) => (
            <FilterTab
              key={key}
              isActive={statusFilter === key}
              onClick={() => setStatusFilter(key)}
              label={label}
            />
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="ae-table-panel">
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState error={error} onRetry={fetchApps} />
        ) : filtered.length === 0 ? (
          <EmptyState search={search} statusFilter={statusFilter} onClear={clearSearch} />
        ) : (
          <div className="ae-table-scroll">
            <table className="ae-table">
              <TableHeader />
              <tbody>
                {filtered.map((app, index) => (
                  <TableRow
                    key={app._id}
                    app={app}
                    index={index}
                    onView={(id) => setViewModalId(id)}
                    onApprove={handleApprove}
                    onReject={handleReject}
                    onAssignBooth={openBoothModal}
                    onRemoveBooth={handleRemoveBooth}
                    onDelete={setDeleteTarget}
                    actionLoading={actionLoading}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      <ViewDetailsModal
        app={viewModal}
        onClose={() => setViewModalId(null)}
        onApprove={handleApprove}
        onReject={handleReject}
        onAssignBooth={openBoothModal}
        onRemoveBooth={handleRemoveBooth}
        onDelete={setDeleteTarget}
        actionLoading={actionLoading}
      />

      <BoothAssignmentModal
        show={showBoothModal}
        app={selectedAppForBooth}
        booths={booths}
        selectedBooth={selectedBooth}
        onSelectBooth={setSelectedBooth}
        onConfirm={handleAssignBooth}
        onCancel={() => setShowBoothModal(false)}
        assigning={assigningBooth}
      />

      <DeleteModal
        deleteTarget={deleteTarget}
        deleteLoading={deleteLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <AppToast toast={toast} />
    </div>
  );
}

export default AdminExhibitors;