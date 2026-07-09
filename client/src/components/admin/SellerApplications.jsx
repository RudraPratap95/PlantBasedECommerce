import { useState, useEffect } from "react";
import { Check, X, FileText, Download, Loader } from "lucide-react";
import { toast } from "react-hot-toast";
import request from "../../services/api"; // Assuming a direct import or via a service

function SellerApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await request("/users/admin/sellers/pending");
      setApplications(res.data || []);
    } catch (error) {
      console.error("Failed to fetch applications", error);
      toast.error("Failed to fetch pending applications");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      setActionLoading(id);
      await request(`/users/admin/sellers/${id}/approve`, { method: "PATCH" });
      toast.success("Seller approved successfully");
      setApplications((prev) => prev.filter((app) => app._id !== id));
    } catch (error) {
      toast.error(error.message || "Failed to approve seller");
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm("Are you sure you want to reject this application?")) return;
    try {
      setActionLoading(id);
      await request(`/users/admin/sellers/${id}/reject`, { method: "PATCH" });
      toast.success("Seller rejected successfully");
      setApplications((prev) => prev.filter((app) => app._id !== id));
    } catch (error) {
      toast.error(error.message || "Failed to reject seller");
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader className="animate-spin text-green-600 w-8 h-8" />
      </div>
    );
  }

  if (applications.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm p-12 text-center transition-colors">
        <div className="w-16 h-16 bg-gray-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors">
          <FileText className="text-gray-400 dark:text-slate-400 w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2 transition-colors">No Pending Applications</h3>
        <p className="text-gray-500 dark:text-slate-400 transition-colors">All caught up! There are currently no sellers waiting for approval.</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm overflow-hidden transition-colors">
      <div className="p-6 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center transition-colors">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white transition-colors">Review Seller Applications</h2>
        <span className="bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-400 py-1 px-3 rounded-full text-xs font-bold transition-colors">
          {applications.length} Pending
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 dark:bg-slate-700 text-gray-500 dark:text-slate-300 text-xs uppercase tracking-wider transition-colors">
              <th className="p-4 font-bold">User</th>
              <th className="p-4 font-bold">Business Details</th>
              <th className="p-4 font-bold">Documents</th>
              <th className="p-4 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-slate-700 transition-colors">
            {applications.map((app) => (
              <tr key={app._id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                <td className="p-4">
                  <div className="font-bold text-gray-800 dark:text-white transition-colors">{app.fullName}</div>
                  <div className="text-sm text-gray-500 dark:text-slate-400 transition-colors">{app.email}</div>
                  <div className="text-xs text-gray-400 dark:text-slate-500 mt-1 transition-colors">Applied: {new Date(app.createdAt).toLocaleDateString()}</div>
                </td>
                <td className="p-4">
                  <div className="font-bold text-gray-800 dark:text-white transition-colors">{app.businessDetails?.businessName}</div>
                  <div className="text-xs text-gray-500 dark:text-slate-400 max-w-[250px] truncate transition-colors" title={app.businessDetails?.description}>
                    {app.businessDetails?.description}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-slate-400 mt-1 transition-colors">
                    {app.businessDetails?.city}, {app.businessDetails?.state}
                  </div>
                </td>
                <td className="p-4">
                  <div className="space-y-2">
                    {app.businessDetails?.gstNumber && (
                      <div className="text-xs flex items-center gap-1">
                        <span className="font-bold text-gray-500 dark:text-slate-400 transition-colors">GST:</span>
                        <span className="uppercase dark:text-slate-300 transition-colors">{app.businessDetails.gstNumber}</span>
                      </div>
                    )}
                    {app.businessDetails?.panCard && (
                      <div className="text-xs flex items-center gap-1">
                        <span className="font-bold text-gray-500 dark:text-slate-400 transition-colors">PAN:</span>
                        <span className="uppercase dark:text-slate-300 transition-colors">{app.businessDetails.panCard}</span>
                      </div>
                    )}
                    {app.businessDetails?.document ? (
                      <a
                        href={app.businessDetails.document}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium transition-colors"
                      >
                        <Download size={12} /> View Document
                      </a>
                    ) : (
                      <span className="text-xs text-gray-400 dark:text-slate-500 italic transition-colors">No document</span>
                    )}
                  </div>
                </td>
                <td className="p-4 text-right space-x-2">
                  <button
                    onClick={() => handleReject(app._id)}
                    disabled={actionLoading === app._id}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-lg text-sm font-bold transition disabled:opacity-50"
                  >
                    <X size={16} /> Reject
                  </button>
                  <button
                    onClick={() => handleApprove(app._id)}
                    disabled={actionLoading === app._id}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/40 rounded-lg text-sm font-bold transition disabled:opacity-50"
                  >
                    {actionLoading === app._id ? <Loader size={16} className="animate-spin" /> : <Check size={16} />}
                    Approve
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default SellerApplications;
