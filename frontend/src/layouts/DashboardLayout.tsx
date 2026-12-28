import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Cpu,
  FileCheck2,
  FilePlus2,
  GitBranch,
  History,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  Network,
  Settings,
  ShieldCheck,
  Wallet,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { connectMetaMask, ENV_CHAIN_ID } from '../services/web3';

interface NavGroup {
  title?: string;
  items: Array<{ to: string; label: string; icon: React.ReactNode; roles?: string[] }>;
}

export const DashboardLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [walletError, setWalletError] = useState<string | null>(null);

  const navGroups: NavGroup[] = [
    {
      items: [{ to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> }],
    },
    {
      title: 'Certificate Registration',
      items: [
        {
          to: '/register',
          label: 'Register Certificates',
          icon: <FilePlus2 className="w-4 h-4" />,
          roles: ['ADMIN', 'ISSUER'],
        },
        {
          to: '/history/processing',
          label: 'Processing History',
          icon: <Activity className="w-4 h-4" />,
        },
      ],
    },
    {
      title: 'Certificate Verification',
      items: [
        {
          to: '/verify',
          label: 'Verify Certificate',
          icon: <FileCheck2 className="w-4 h-4" />,
        },
        {
          to: '/history/verification',
          label: 'Verification History',
          icon: <History className="w-4 h-4" />,
        },
      ],
    },
    {
      title: 'Research Explorer',
      items: [
        {
          to: '/research/batching',
          label: 'Adaptive Batching',
          icon: <Cpu className="w-4 h-4" />,
        },
        {
          to: '/research/merkle',
          label: 'Merkle Tree Explorer',
          icon: <GitBranch className="w-4 h-4" />,
        },
        {
          to: '/research/phdag',
          label: 'PHDAG Explorer',
          icon: <Network className="w-4 h-4" />,
        },
        {
          to: '/research/blockchain',
          label: 'Blockchain Records',
          icon: <Link2 className="w-4 h-4" />,
        },
        {
          to: '/research/performance',
          label: 'Performance Analysis',
          icon: <BarChart3 className="w-4 h-4" />,
        },
      ],
    },
    {
      items: [{ to: '/settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> }],
    },
  ];

  const handleConnectWallet = async () => {
    setWalletError(null);
    try {
      const { address } = await connectMetaMask(ENV_CHAIN_ID);
      setWalletAddress(address);
    } catch (err) {
      setWalletError((err as Error).message);
    }
  };

  const renderNav = () => (
    <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
      {navGroups.map((group, idx) => {
        const visibleItems = group.items.filter(
          (item) => !item.roles || (user && item.roles.includes(user.role))
        );
        if (visibleItems.length === 0) return null;

        return (
          <div key={idx}>
            {group.title && (
              <div className="px-3 mb-1.5 text-[11px] font-semibold tracking-wider uppercase text-navy-300">
                {group.title}
              </div>
            )}
            <div className="space-y-1">
              {visibleItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-navy-100 hover:bg-navy-800 hover:text-white'
                    }`
                  }
                >
                  {item.icon}
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-navy-900 text-white border-r border-navy-800 shrink-0">
        <div className="px-5 py-4 border-b border-navy-800 flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-blue-600 text-white">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight leading-tight">CertChain PHDAG</div>
            <div className="text-[11px] text-navy-300">Adaptive Merkle Registry</div>
          </div>
        </div>
        {renderNav()}
        <div className="p-4 border-t border-navy-800 text-xs text-navy-200 space-y-2">
          {user ? (
            <>
              <div className="font-medium text-white truncate">{user.name}</div>
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded bg-navy-800 text-blue-300 font-mono text-[11px]">
                  {user.role}
                </span>
                <button
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                  className="inline-flex items-center gap-1 text-navy-300 hover:text-white"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out
                </button>
              </div>
            </>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium"
            >
              Sign In
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-navy-900 text-white flex flex-col">
            <div className="px-5 py-4 border-b border-navy-800 flex items-center justify-between">
              <span className="font-bold text-sm">CertChain PHDAG</span>
              <button onClick={() => setSidebarOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNav()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 lg:px-8 py-3 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-sm font-semibold text-navy-900 hidden sm:block">
                Academic Certificate Verification System
              </h1>
              <p className="text-xs text-slate-500 hidden md:block">
                Adaptive Batch-Linked Merkle Trees &amp; PHDAG on Ethereum
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {walletAddress ? (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-mono">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                </span>
              </div>
            ) : (
              <button
                onClick={handleConnectWallet}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-navy-200 bg-navy-50 text-navy-800 hover:bg-navy-100 text-xs font-medium"
              >
                <Wallet className="w-3.5 h-3.5" />
                <span>Connect MetaMask</span>
              </button>
            )}
          </div>
        </header>

        {walletError && (
          <div className="mx-4 lg:mx-8 mt-3 px-4 py-2 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between">
            <span>{walletError}</span>
            <button onClick={() => setWalletError(null)} className="font-semibold ml-4">
              Dismiss
            </button>
          </div>
        )}

        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
