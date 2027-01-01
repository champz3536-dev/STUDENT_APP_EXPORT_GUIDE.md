import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import {
  VALIDATION,
  validateProjectDescription,
  validateProjectName,
} from '../lib/validation';

interface ProjectModalProps {
  isOpen: boolean;
  mode: 'create' | 'rename';
  initialName?: string;
  initialDescription?: string;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (name: string, description: string) => Promise<void>;
}

export function ProjectModal({
  isOpen,
  mode,
  initialName = '',
  initialDescription = '',
  isSubmitting,
  onClose,
  onSubmit,
}: ProjectModalProps) {
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName(initialName);
      setDescription(initialDescription);
      setError(null);
    }
  }, [isOpen, initialName, initialDescription]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nameErr = validateProjectName(name);
    if (nameErr) {
      setError(nameErr);
      return;
    }
    const descErr = validateProjectDescription(description);
    if (descErr) {
      setError(descErr);
      return;
    }
    setError(null);
    try {
      await onSubmit(name.trim(), description.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save project. Please try again.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2
            id="project-modal-title"
            className="font-display text-lg font-semibold text-slate-900"
          >
            {mode === 'create' ? 'Create new project' : 'Rename project'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close dialog"
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="project-name-input" className="text-sm font-medium text-slate-900">
                Project name
              </label>
              <span className="text-xs text-slate-500 tabular-nums">
                {name.length}/{VALIDATION.PROJECT_NAME_MAX_LENGTH}
              </span>
            </div>
            <input
              id="project-name-input"
              type="text"
              autoFocus
              autoComplete="off"
              name="electrolab-new-project-title"
              required
              maxLength={VALIDATION.PROJECT_NAME_MAX_LENGTH}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. LED Traffic Light"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-700 focus:ring-2 focus:ring-sky-700/15"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="project-desc-input" className="text-sm font-medium text-slate-900">
                Description <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <span className="text-xs text-slate-500 tabular-nums">
                {description.length}/{VALIDATION.PROJECT_DESC_MAX_LENGTH}
              </span>
            </div>
            <textarea
              id="project-desc-input"
              rows={3}
              autoComplete="off"
              maxLength={VALIDATION.PROJECT_DESC_MAX_LENGTH}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what your circuit and sketch will do."
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-700 focus:ring-2 focus:ring-sky-700/15 resize-none"
            />
          </div>

          {mode === 'create' && (
            <p className="text-xs text-slate-500">
              Board: Arduino Uno · Includes starter sketch
            </p>
          )}

          {error && (
            <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {isSubmitting
                ? mode === 'create'
                  ? 'Creating...'
                  : 'Saving...'
                : mode === 'create'
                  ? 'Create Project'
                  : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
