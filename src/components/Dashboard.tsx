import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Cpu,
  FolderOpen,
  GraduationCap,
  LayoutGrid,
  List,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { Project } from '../types/project';
import { PWAInstallButton } from './PWAInstallButton';

interface DashboardProps {
  user: User;
  projects: Project[];
  isLoading: boolean;
  loadError: string | null;
  onRetryLoad: () => void;
  onCreateClick: () => void;
  onOpenProject: (project: Project) => void;
  onRenameClick: (project: Project) => void;
  onDeleteClick: (project: Project) => void;
  onOpenLearning: () => void;
  isAdmin: boolean;
  onOpenAdmin: () => void;
  onOpenVerify: () => void;
  onSignOut: () => void;
}

function formatDate(project: Project): string {
  const ts = project.updatedAt || project.createdAt;
  if (!ts) return 'Just now';
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(ts.toDate());
  } catch {
    return 'Recently';
  }
}

export function Dashboard({
  user,
  projects,
  isLoading,
  loadError,
  onRetryLoad,
  onCreateClick,
  onOpenProject,
  onRenameClick,
  onDeleteClick,
  onOpenLearning,
  isAdmin,
  onOpenAdmin,
  onOpenVerify,
  onSignOut,
}: DashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'updated' | 'name'>('updated');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const displayName = user.displayName || user.email?.split('@')[0] || 'Maker';

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? projects.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q)
        )
      : [...projects];

    if (sortBy === 'name') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      list.sort((a, b) => {
        const msA = a.updatedAt ? a.updatedAt.toMillis() : 0;
        const msB = b.updatedAt ? b.updatedAt.toMillis() : 0;
        return msB - msA;
      });
    }
    return list;
  }, [projects, searchQuery, sortBy]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: Brand wordmark — breadcrumb/nav — primary action */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <span className="font-display text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            ElectroLab 360
          </span>

          <nav className="flex items-center gap-4 sm:gap-6 text-sm text-slate-600">
            <span className="hidden sm:inline font-medium text-slate-900 whitespace-nowrap shrink-0">
              My Projects
            </span>
            <button
              type="button"
              onClick={onOpenLearning}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <GraduationCap className="w-4 h-4" />
              Arduino Learning
            </button>
            <button
              type="button"
              onClick={onOpenVerify}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-4 h-4" />
              Verify Cert
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold text-amber-950 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Shield className="w-4 h-4" />
                Admin
              </button>
            )}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <PWAInstallButton compact />
            <div className="hidden md:flex items-center gap-2.5 text-sm text-slate-600">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full object-cover border border-slate-200"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 text-xs font-semibold flex items-center justify-center">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="max-w-[160px] truncate">{displayName}</span>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10">
        {/* Heading Row */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-8 border-b border-slate-200">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900">
              Projects
            </h1>
            <p className="text-sm text-slate-600 mt-1 tabular-nums">
              {isLoading
                ? 'Loading your workspace...'
                : `${projects.length} ${projects.length === 1 ? 'project' : 'projects'} saved to ${user.email}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateClick}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            New Project
          </button>
        </div>

        {/* Toolbar */}
        {!isLoading && projects.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-6">
            <div className="relative w-full sm:max-w-xs">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects..."
                aria-label="Search projects"
                className="w-full pl-9 pr-3 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-sky-700 focus:ring-2 focus:ring-sky-700/15"
              />
            </div>

            <div className="flex items-center gap-3">
              <label htmlFor="sort-projects" className="text-xs text-slate-500 whitespace-nowrap">
                Sort
              </label>
              <select
                id="sort-projects"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'updated' | 'name')}
                className="px-3 py-2 text-sm text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-sky-700"
              >
                <option value="updated">Recently updated</option>
                <option value="name">Name A–Z</option>
              </select>

              <div
                className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
                role="group"
                aria-label="View mode"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                  className={`p-1.5 rounded-md transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                  className={`p-1.5 rounded-md transition-colors ${
                    viewMode === 'list'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Error State */}
        {loadError && (
          <div
            role="alert"
            className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{loadError}</span>
            </div>
            <button
              type="button"
              onClick={onRetryLoad}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-800 bg-white border border-red-200 hover:bg-red-100/60 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
            {[0, 1, 2].map((key) => (
              <div
                key={key}
                className="bg-white border border-slate-200 rounded-xl p-6 animate-pulse"
              >
                <div className="h-5 bg-slate-200 rounded w-2/3 mb-3" />
                <div className="h-3.5 bg-slate-100 rounded w-1/2 mb-5" />
                <div className="h-4 bg-slate-100 rounded w-full mb-2" />
                <div className="h-4 bg-slate-100 rounded w-4/5 mb-6" />
                <div className="flex gap-2 pt-4 border-t border-slate-100">
                  <div className="h-8 bg-slate-200 rounded w-20" />
                  <div className="h-8 bg-slate-100 rounded w-20" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !loadError && projects.length === 0 && (
          <div className="mt-10 bg-white border border-slate-200 rounded-xl p-12 text-center">
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-sky-700 flex items-center justify-center mx-auto mb-4">
              <Cpu className="w-6 h-6" />
            </div>
            <h2 className="font-display text-xl font-semibold text-slate-900 mb-2">
              No projects yet
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed mb-6">
              Create your first Arduino Uno project to store firmware sketches and circuit layouts privately in your account.
            </p>
            <button
              type="button"
              onClick={onCreateClick}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Create First Project
            </button>
          </div>
        )}

        {/* No search matches */}
        {!isLoading && projects.length > 0 && filteredProjects.length === 0 && (
          <div className="py-16 text-center bg-white border border-slate-200 rounded-xl">
            <p className="text-sm text-slate-600 mb-3">
              No projects match &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-sm font-medium text-sky-700 hover:text-sky-800"
            >
              Clear search
            </button>
          </div>
        )}

        {/* Grid View */}
        {!isLoading && filteredProjects.length > 0 && viewMode === 'grid' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProjects.map((project) => (
              <article
                key={project.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900 truncate">
                    {project.name}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1 tabular-nums">
                    Arduino Uno · Updated {formatDate(project)} · {project.circuitParts.length}{' '}
                    {project.circuitParts.length === 1 ? 'part' : 'parts'}
                  </p>
                  <p className="text-sm text-slate-600 mt-3 leading-relaxed line-clamp-2 min-h-[2.75rem]">
                    {project.description || 'No description added yet.'}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenProject(project)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    Open
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onRenameClick(project)}
                      aria-label={`Rename ${project.name}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Rename
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteClick(project)}
                      aria-label={`Delete ${project.name}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* List View */}
        {!isLoading && filteredProjects.length > 0 && viewMode === 'list' && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-3 px-5">Project</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Board</th>
                  <th className="py-3 px-4 hidden md:table-cell">Parts</th>
                  <th className="py-3 px-4 hidden md:table-cell">Updated</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProjects.map((project) => (
                  <tr
                    key={project.id}
                    className="border-b last:border-b-0 border-slate-100 hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      <button
                        type="button"
                        onClick={() => onOpenProject(project)}
                        className="font-medium text-sm text-slate-900 hover:text-sky-700 text-left block truncate max-w-[260px]"
                      >
                        {project.name}
                      </button>
                      {project.description && (
                        <p className="text-xs text-slate-500 truncate max-w-[300px] mt-0.5">
                          {project.description}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 hidden sm:table-cell whitespace-nowrap">
                      Arduino Uno
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 hidden md:table-cell tabular-nums">
                      {project.circuitParts.length}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 hidden md:table-cell tabular-nums whitespace-nowrap">
                      {formatDate(project)}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenProject(project)}
                          className="px-3 py-1.5 text-xs font-medium text-white bg-sky-700 hover:bg-sky-800 rounded-md transition-colors whitespace-nowrap shrink-0"
                        >
                          Open
                        </button>
                        <button
                          type="button"
                          onClick={() => onRenameClick(project)}
                          aria-label={`Rename ${project.name}`}
                          className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteClick(project)}
                          aria-label={`Delete ${project.name}`}
                          className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
