import React, { useEffect, useState } from "react";
import axios from "axios";
import ThreatMap from "../components/ThreatMap";
import RiskDial from "../components/RiskDial";
import EscalateButton from "../components/EscalateButton";
import DownloadButton from "../components/DownloadButton";
import EnforcementPanel from "../components/EnforcementPanel";
import RLFeedbackPanel from "../components/RLFeedbackPanel";
import CaseExportButton from "../components/CaseExportButton";

const AdminPage = () => {
  const [reports, setReports] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [riskFilter, setRiskFilter] = useState("");
  const [searchWallet, setSearchWallet] = useState("");

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const url = import.meta.env.VITE_BACKEND_URL;
        if (!url) throw new Error("VITE_BACKEND_URL is not defined");

        const res = await axios.get(`${url}/api/reports`);
        setReports(res.data);
      } catch (error) {
        console.error("Error fetching reports:", error.message || error);
      }
    };

    fetchReports();
  }, []);

  const filteredReports = reports.filter((report) => {
    const matchesStatus = statusFilter ? report.status === statusFilter : true;
    const matchesRisk = riskFilter ? report.risk === riskFilter : true;
    const matchesWallet = searchWallet ? report.wallet.includes(searchWallet) : true;
    return matchesStatus && matchesRisk && matchesWallet;
  });

  return (
    <div className="max-w-6xl mx-auto bg-white p-6 rounded-md shadow-md">
      <h1 className="text-2xl font-bold mb-6 text-center">🛡️ Admin Dashboard</h1>

      {/* Threat Map with Geo-IP */}
      <div className="my-6">
        <h2 className="text-lg font-semibold mb-2">📍 Suspicious Wallets Threat Map</h2>
        <ThreatMap />
      </div>

      {/* Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 mb-4">
        <select
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border p-2 rounded"
          value={statusFilter}
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="reviewed">Reviewed</option>
          <option value="escalated">Escalated</option>
        </select>

        <select
          onChange={(e) => setRiskFilter(e.target.value)}
          className="border p-2 rounded"
          value={riskFilter}
        >
          <option value="">All Risk Levels</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        <input
          type="text"
          placeholder="Search by Wallet"
          className="border p-2 rounded flex-1"
          value={searchWallet}
          onChange={(e) => setSearchWallet(e.target.value)}
        />
      </div>

      {/* Reports Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-300 text-sm">
          <thead>
            <tr className="bg-gray-100">
              <th className="py-2 px-4 border-b">Wallet</th>
              <th className="py-2 px-4 border-b">Risk</th>
              <th className="py-2 px-4 border-b">Status</th>
              <th className="py-2 px-4 border-b">Timestamp</th>
              <th className="py-2 px-4 border-b">Details</th>
              <th className="py-2 px-4 border-b">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredReports.map((report, index) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="py-2 px-4 border-b">{report.wallet}</td>
                <td className="py-2 px-4 border-b capitalize">{report.risk}</td>
                <td className="py-2 px-4 border-b capitalize">{report.status}</td>
                <td className="py-2 px-4 border-b">
                  {new Date(report.timestamp).toLocaleString()}
                </td>
                <td className="py-2 px-4 border-b">
                  <RiskDial score={report.riskScore || 0} tags={report.tags || []} />
                </td>
                <td className="py-2 px-4 border-b text-center space-y-1">
                  {report.status !== "escalated" && (
                    <EscalateButton entityId={report.wallet} />
                  )}

                  {/* Show source labels */}
                  {report.source === "contract" && (
                    <span className="inline-block text-xs font-medium bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                      Flagged via Contract
                    </span>
                  )}
                  {report.source === "admin" && (
                    <span className="inline-block text-xs font-medium bg-red-100 text-red-700 px-2 py-1 rounded-full">
                      Escalated by Admin
                    </span>
                  )}

                  {/* Case Export Button */}
                  {report.caseId && (
                    <div className="mt-2">
                      <CaseExportButton caseId={report.caseId} />
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {filteredReports.length === 0 && (
              <tr>
                <td colSpan="6" className="text-center py-4 text-gray-500">
                  No reports found matching the filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Global Report Export */}
      <div className="mt-4 text-right">
        <DownloadButton
          filters={{
            wallet: searchWallet,
            status: statusFilter,
            riskLevel: riskFilter,
          }}
        />
      </div>

      <div className="mt-10">
        <RLFeedbackPanel />
      </div>

      {/* Enforcement Smart Contract Panel */}
      <div className="mt-10">
        <h2 className="text-lg font-semibold mb-2">🔐 Smart Contract Enforcement</h2>
        <EnforcementPanel />
      </div>
    </div>
  );
};

export default AdminPage;
