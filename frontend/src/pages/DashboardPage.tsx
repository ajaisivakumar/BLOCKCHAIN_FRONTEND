import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Award,
  CheckCircle2,
  FileCheck2,
  FilePlus2,
  Layers,
  Link2,
  ShieldAlert,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/StatusBadge';
import { ProcessingJob } from '../types';

interface DashboardStatsResponse {
  stats: {
    totalCertificates: number;
    completedCertificates: number;
    revokedCertificates: number;
    totalBatches: number;
    confirmedBatches: number;
    totalVerifications: number;
    validVerifications: number;
    totalTransactions: number;
    totalJobs: number;
  };
  recentJobs: ProcessingJob[];
  recentVerifications: Array<{
    id: string;
    result: string;
    verificationDuration: number;
    uploadedFilename: string | null;
    timestamp: string;
    certificate: {
      id: string;
      studentName: string | null;
      certificateNumber: string | null;
      originalFilename: string;
    } | null;
  }>;
}

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<DashboardStatsResponse>('/api/dashboard/stats')
      .then(setData)
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats;

  const cards = [
    {
      label: 'Registered Certificates',
      value: stats?.totalCertificates ?? 0,
      sub: `${stats?.completedCertificates ?? 0} completed & archived`,
      icon: <Award className="w-5 h-5 text-blue-600" />,
    },
    {
      label: 'Registered Batches',
      value: stats?.totalBatches ?? 0,
      sub: `${stats?.confirmedBatches ?? 0} anchored on Ethereum`,
      icon: <Layers className="w-5 h-5 text-indigo-600" />,
    },
    {
      label: 'Verified Checks',
      value: stats?.totalVerifications ?? 0,
      sub: `${stats?.validVerifications ?? 0} valid certificates`,
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
    },
    {
      label: 'Revoked Certificates',
      value: stats?.revokedCertificates ?? 0,
      sub: 'On-chain revocation registry',
      icon: <ShieldAlert className="w-5 h-5 text-red-600" />,
    },
    {
      label: 'Blockchain Transactions',
      value: stats?.totalTransactions ?? 0,
      sub: 'Verified Ethereum receipts',
      icon: <Link2 className="w-5 h-5 text-violet-600" />,
    },
    {
      label: 'Processing Jobs',
      value: stats?.totalJobs ?? 0,
      sub: 'Bulk issuance pipelines',
      icon: <Activity className="w-5 h-5 text-navy-700" />,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Primary Prominent Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(user?.role === 'ISSUER' || user?.role === 'ADMIN') && (
          <Link
            to="/register"
            className="group bg-navy-900 hover:bg-navy-800 text-white rounded-2xl p-6 flex items-center justify-between transition shadow-sm"
          >
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-blue-300 mb-1">
                Feature 1 · Bulk Issuance
              </div>
              <h2 className="text-xl font-bold">Register Certificates</h2>
              <p className="text-sm text-navy-200 mt-1">
                Upload a certificate folder, compute adaptive Merkle batches &amp; PHDAG links, anchor on Ethereum, and archive to Google Drive.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-blue-600 group-hover:scale-105 transition shrink-0 ml-4">
              <FilePlus2 className="w-7 h-7" />
            </div>
          </Link>
        )}

        <Link
          to="/verify"
          className={`group bg-white hover:border-blue-400 border-2 border-slate-200 rounded-2xl p-6 flex items-center justify-between transition shadow-sm ${
            user?.role === 'VERIFIER' ? 'md:col-span-2' : ''
          }`}
        >
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-600 mb-1">
              Feature 2 · Employer &amp; Public Verification
            </div>
            <h2 className="text-xl font-bold text-navy-900">Verify Certificate</h2>
            <p className="text-sm text-slate-600 mt-1">
              Upload a processed PDF certificate to verify QR authenticity, SHA-256 document hash, Merkle Proof, PHDAG lineage, and revocation status.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-emerald-50 text-emerald-700 group-hover:scale-105 transition shrink-0 ml-4">
            <FileCheck2 className="w-7 h-7" />
          </div>
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          Failed to load dashboard statistics: {error}
        </div>
      )}

      {/* Database Statistics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-start justify-between"
          >
            <div>
              <div className="text-xs font-medium text-slate-500">{c.label}</div>
              <div className="text-3xl font-bold text-navy-900 mt-1">
                {loading ? '—' : c.value.toLocaleString()}
              </div>
              <div className="text-xs text-slate-500 mt-1">{c.sub}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">{c.icon}</div>
          </div>
        ))}
      </div>

      {/* Empty State Banner if zero certificates */}
      {!loading && stats && stats.totalCertificates === 0 && (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center">
          <h3 className="text-base font-semibold text-navy-900">No Certificates Registered Yet</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-lg mx-auto">
            All numbers above reflect live PostgreSQL records. Upload a folder of PDF certificates
            using Register Certificates to execute the Adaptive Merkle + PHDAG pipeline.
          </p>
        </div>
      )}

      {/* Activity Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-navy-900">Recent Processing Activity</h3>
            <Link to="/history/processing" className="text-xs font-medium text-blue-600 hover:underline">
              View all
            </Link>
          </div>
          {data && data.recentJobs.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {data.recentJobs.map((job) => (
                <Link
                  key={job.id}
                  to={`/register?jobId=${job.id}`}
                  className="px-5 py-3.5 flex items-center justify-between hover:bg-slate-50 transition"
                >
                  <div>
                    <div className="text-sm font-medium text-navy-900">{job.uploadedFolderName}</div>
                    <div className="text-xs text-slate-500">
                      {job.processedFiles}/{job.validFiles} certificates ·{' '}
                      {new Date(job.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <StatusBadge status={job.status} />
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center text-xs text-slate-500">No processing jobs recorded yet.</div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-navy-900">Recent Verification Activity</h3>
            <Link to="/history/verification" className="text-xs font-medium text-blue-600 hover:underline">
              View all
            </Link>
          </div>
          {data && data.recentVerifications.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {data.recentVerifications.map((log) => (
                <div key={log.id} className="px-5 py-3.5 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-navy-900">
                      {log.certificate?.id || log.uploadedFilename || 'Uploaded PDF'}
                    </div>
                    <div className="text-xs text-slate-500">
                      {log.verificationDuration} ms · {new Date(log.timestamp).toLocaleString()}
                    </div>
                  </div>
                  <StatusBadge status={log.result} />
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center text-xs text-slate-500">
              No certificate verifications recorded yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
