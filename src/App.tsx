import { useCallback, useEffect, useState } from 'react';
import { AccessRestricted } from './components/AccessRestricted';
import { AdminPanel, type AdminPreviewProject } from './components/AdminPanel';
import { AuthLanding } from './components/AuthLanding';
import { Dashboard } from './components/Dashboard';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FirebaseProvider, useAuth } from './components/FirebaseProvider';
import { ProjectModal } from './components/ProjectModal';
import { ProjectWorkspace } from './components/ProjectWorkspace';
import { TestingBanner } from './components/TestingBanner';
import { OfflineIndicator } from './components/OfflineIndicator';
import { WelcomeModal, type WelcomeEmailStatus } from './components/WelcomeModal';
import { ArduinoLearningHub } from './components/learning/ArduinoLearningHub';
import { CertificateVerifyPage } from './components/learning/CertificateVerifyPage';
import { authedFetch } from './lib/apiClient';
import {
  createProject,
  deleteProject,
  listUserProjects,
  renameProject,
  saveProjectWorkspace,
} from './services/projectService';
import type { CircuitPart, CircuitWire, Project } from './types/project';

function formatReadableError(error: unknown, fallback: string): string {
  if (!(error instanceof Error)) return fallback;
  try {
    const parsed = JSON.parse(error.message) as { error?: string };
    if (parsed && typeof parsed.error === 'string') {
      if (parsed.error.includes('insufficient permissions')) {
        return 'Permission denied on the testing database. Verify you are an approved tester and not blocked.';
      }
      if (parsed.error.includes('Quota exceeded')) {
        return 'Database free-tier quota exceeded for today. It resets at midnight Pacific time.';
      }
      return parsed.error;
    }
  } catch {
    // Plain error message
  }
  return error.message || fallback;
}

function readInitialVerifyId(): string | null {
  try {
    const url = new URL(window.location.href);
    const param = url.searchParams.get('verify');
    if (param !== null) return param.trim().toUpperCase();
    const match = /^\/verify\/([^/]+)\/?$/i.exec(url.pathname);
    if (match) return decodeURIComponent(match[1]).trim().toUpperCase();
  } catch {
    // Ignore URL parsing issues
  }
  return null;
}

function AppContent() {
  const { user, authReady, access, refreshAccess, signOut } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [adminPreviewProject, setAdminPreviewProject] = useState<AdminPreviewProject | null>(null);
  const [section, setSection] = useState<'projects' | 'learning' | 'admin'>('projects');

  // Public certificate verification route state (accessible signed out or signed in)
  const [verifyOpen, setVerifyOpen] = useState(() => readInitialVerifyId() !== null);
  const [verifyInitialId, setVerifyInitialId] = useState(() => readInitialVerifyId() ?? '');

  // Modal state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState<Project | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [isMutating, setIsMutating] = useState(false);
  const [welcomeInfo, setWelcomeInfo] = useState<WelcomeEmailStatus | null>(null);

  const openVerifyPage = useCallback((certId?: string) => {
    const clean = (certId ?? '').trim().toUpperCase();
    setVerifyInitialId(clean);
    setVerifyOpen(true);
    try {
      const url = new URL(window.location.href);
      if (clean) url.searchParams.set('verify', clean);
      else url.searchParams.set('verify', '');
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history API issues
    }
  }, []);

  const closeVerifyPage = useCallback(() => {
    setVerifyOpen(false);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('verify');
      if (/^\/verify\//i.test(url.pathname)) {
        url.pathname = '/';
      }
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history API issues
    }
  }, []);

  const loadProjects = useCallback(async (ownerId: string) => {
    setIsLoadingProjects(true);
    setLoadError(null);
    try {
      const items = await listUserProjects(ownerId);
      setProjects(items);
    } catch (error) {
      setLoadError(formatReadableError(error, 'Could not load your projects.'));
    } finally {
      setIsLoadingProjects(false);
    }
  }, []);

  const triggerWelcomeEmail = useCallback((email: string, displayName: string) => {
    const storageKey = `el360_testing_welcome_shown_${email}`;
    let alreadyShown = false;
    try {
      alreadyShown = window.localStorage.getItem(storageKey) === '1';
    } catch {
      alreadyShown = false;
    }
    if (alreadyShown) return;

    void authedFetch('/api/welcome-email', {
      method: 'POST',
      body: JSON.stringify({ name: displayName }),
    })
      .then((r) => r.json())
      .then((data: {
        sent?: boolean;
        reason?: string;
        preview?: {
          subject?: string;
          recipient?: string;
          name?: string;
          whatYouCanDo?: string[];
          whatToPrepare?: string[];
        };
      }) => {
        if (data.preview) {
          setWelcomeInfo({
            sent: Boolean(data.sent),
            reason: data.reason ?? 'unknown',
            recipient: data.preview.recipient ?? email,
            name: data.preview.name ?? displayName,
            subject: data.preview.subject ?? 'Welcome to ElectroLab 360 (Testing)',
            whatYouCanDo: data.preview.whatYouCanDo ?? [],
            whatToPrepare: data.preview.whatToPrepare ?? [],
          });
          try {
            window.localStorage.setItem(storageKey, '1');
          } catch {
            // Ignore storage errors
          }
        }
      })
      .catch(() => {
        // Non-blocking welcome card
      });
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (!user || !access.allowed) {
      setProjects([]);
      setActiveProjectId(null);
      setAdminPreviewProject(null);
      setSection('projects');
      setLoadError(null);
      setIsCreateOpen(false);
      setRenameTarget(null);
      setDeleteTarget(null);
      setWelcomeInfo(null);
      return;
    }

    void loadProjects(user.uid);
    const email = (user.email ?? '').trim().toLowerCase();
    if (email) {
      const displayName = user.displayName?.trim() || email.split('@')[0] || 'Maker';
      triggerWelcomeEmail(email, displayName);
    }
  }, [authReady, user, access.allowed, loadProjects, triggerWelcomeEmail]);

  const activeProject = projects.find((p) => p.id === activeProjectId) ?? null;

  const handleCreateProject = async (name: string, description: string) => {
    if (!user) return;
    setIsMutating(true);
    try {
      const created = await createProject(user.uid, name, description);
      setProjects((prev) => [created, ...prev]);
      setIsCreateOpen(false);
      setActiveProjectId(created.id);
    } catch (error) {
      throw new Error(formatReadableError(error, 'Could not create project.'));
    } finally {
      setIsMutating(false);
    }
  };

  const handleRenameProject = async (name: string, description: string) => {
    if (!renameTarget || !user) return;
    setIsMutating(true);
    try {
      await renameProject(renameTarget.id, name, description);
      await loadProjects(user.uid);
      setRenameTarget(null);
    } catch (error) {
      throw new Error(formatReadableError(error, 'Could not rename project.'));
    } finally {
      setIsMutating(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!deleteTarget) return;
    setIsMutating(true);
    try {
      await deleteProject(deleteTarget.id);
      setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      if (activeProjectId === deleteTarget.id) {
        setActiveProjectId(null);
      }
      setDeleteTarget(null);
    } catch (error) {
      setLoadError(formatReadableError(error, 'Could not delete project.'));
      setDeleteTarget(null);
    } finally {
      setIsMutating(false);
    }
  };

  const handleSaveWorkspace = async (
    code: string,
    circuitParts: CircuitPart[],
    circuitWires: CircuitWire[]
  ) => {
    if (!activeProject || !user) return;
    try {
      await saveProjectWorkspace(
        activeProject.id,
        code,
        circuitParts,
        circuitWires
      );
      await loadProjects(user.uid);
    } catch (error) {
      throw new Error(formatReadableError(error, 'Could not save project.'));
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 print:min-h-0 print:bg-white">
      <TestingBanner />

      {/* Public Certificate Check Page (works signed-in OR signed-out) */}
      {verifyOpen ? (
        <CertificateVerifyPage
          initialCertId={verifyInitialId}
          onBack={closeVerifyPage}
        />
      ) : !authReady ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="font-display text-lg font-semibold text-slate-900">
              ElectroLab 360
            </p>
            <p className="text-xs text-slate-500 mt-1">Loading workspace...</p>
          </div>
        </div>
      ) : !user ? (
        <AuthLanding onOpenVerify={() => openVerifyPage()} />
      ) : !access.allowed ? (
        <AccessRestricted
          email={user.email ?? 'Unknown account'}
          isBlocked={access.isBlocked}
          blockReason={access.blockReason}
          onRetry={() => void refreshAccess()}
          onSignOut={() => void signOut()}
          onOpenVerify={() => openVerifyPage()}
        />
      ) : adminPreviewProject && access.isAdmin ? (
        <ProjectWorkspace
          key={`preview_${adminPreviewProject.id}`}
          project={{
            ...adminPreviewProject,
            createdAt: null,
            updatedAt: null,
          }}
          isAdminPreview
          onBack={() => setAdminPreviewProject(null)}
          onRenameClick={() => {}}
          onSaveWorkspace={async () => {}}
        />
      ) : section === 'admin' && access.isAdmin ? (
        <AdminPanel
          onBack={() => setSection('projects')}
          onPreviewProject={(proj) => setAdminPreviewProject(proj)}
          onOpenLearningPreviews={() => setSection('learning')}
          onOpenVerify={(certId) => openVerifyPage(certId)}
        />
      ) : section === 'learning' ? (
        <ArduinoLearningHub
          user={user}
          isAdmin={access.isAdmin}
          onBackToProjects={() => setSection('projects')}
          onOpenVerify={(certId) => openVerifyPage(certId)}
        />
      ) : activeProject ? (
        <>
          <ProjectWorkspace
            key={activeProject.id}
            project={activeProject}
            onBack={() => setActiveProjectId(null)}
            onRenameClick={() => setRenameTarget(activeProject)}
            onSaveWorkspace={handleSaveWorkspace}
          />
          <ProjectModal
            isOpen={renameTarget !== null}
            mode="rename"
            initialName={renameTarget?.name ?? ''}
            initialDescription={renameTarget?.description ?? ''}
            isSubmitting={isMutating}
            onClose={() => setRenameTarget(null)}
            onSubmit={handleRenameProject}
          />
        </>
      ) : (
        <>
          <Dashboard
            user={user}
            projects={projects}
            isLoading={isLoadingProjects}
            loadError={loadError}
            onRetryLoad={() => void loadProjects(user.uid)}
            onCreateClick={() => setIsCreateOpen(true)}
            onOpenProject={(project) => setActiveProjectId(project.id)}
            onRenameClick={(project) => setRenameTarget(project)}
            onDeleteClick={(project) => setDeleteTarget(project)}
            onOpenLearning={() => setSection('learning')}
            isAdmin={access.isAdmin}
            onOpenAdmin={() => setSection('admin')}
            onOpenVerify={() => openVerifyPage()}
            onSignOut={() => void signOut()}
          />
          <ProjectModal
            isOpen={isCreateOpen}
            mode="create"
            isSubmitting={isMutating}
            onClose={() => setIsCreateOpen(false)}
            onSubmit={handleCreateProject}
          />
          <ProjectModal
            isOpen={renameTarget !== null}
            mode="rename"
            initialName={renameTarget?.name ?? ''}
            initialDescription={renameTarget?.description ?? ''}
            isSubmitting={isMutating}
            onClose={() => setRenameTarget(null)}
            onSubmit={handleRenameProject}
          />
          <DeleteConfirmModal
            isOpen={deleteTarget !== null}
            projectName={deleteTarget?.name ?? ''}
            isDeleting={isMutating}
            onClose={() => setDeleteTarget(null)}
            onConfirm={handleDeleteProject}
          />
          {welcomeInfo && (
            <WelcomeModal
              info={welcomeInfo}
              onClose={() => setWelcomeInfo(null)}
              onStartLearning={() => {
                setWelcomeInfo(null);
                setSection('learning');
              }}
            />
          )}
        </>
      )}
      <OfflineIndicator />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <AppContent />
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
