import { useState } from 'react';
import { ArrowRight, Cpu, ExternalLink, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAuth } from './FirebaseProvider';
import { PWAInstallButton } from './PWAInstallButton';

const HERO_IMAGE_SRC = '/src/assets/images/electrolab_hero_workbench_1798646809076.jpg';

const ROADMAP_PHASES = [
  {
    number: '01',
    title: 'Foundation',
    scope: 'Personal accounts, cloud project dashboard, create, rename, open, and delete projects.',
    milestone: 'Saved project reopens after login',
    state: 'Active',
  },
  {
    number: '02',
    title: 'Circuit Canvas',
    scope: 'Drag and wire Arduino Uno, LED, resistor, push button, and buzzer with safety warnings.',
    milestone: 'Circuit saves and reloads exactly',
    state: 'Planned',
  },
  {
    number: '03',
    title: 'Arduino Simulation',
    scope: 'Built-in code editor, hex compilation, avr8js execution, Run/Stop/Reset, and serial monitor.',
    milestone: 'Button toggles an LED live',
    state: 'Planned',
  },
  {
    number: '04',
    title: 'Sensors & Examples',
    scope: 'HC-SR04 distance slider, servo, 16x2 LCD, potentiometer, and smart blind stick starter.',
    milestone: 'Obstacle triggers the buzzer',
    state: 'Planned',
  },
] as const;

const WORKFLOW_STEPS = [
  {
    step: '01. Plan',
    detail: 'Define your electronics project goal, microcontroller board, and parts list in one place.',
  },
  {
    step: '02. Design',
    detail: 'Arrange components on a clean digital workbench and catch missing grounds or shorts early.',
  },
  {
    step: '03. Code',
    detail: 'Write and organize Arduino sketches directly alongside the circuit they control.',
  },
  {
    step: '04. Simulate',
    detail: 'Test pin behavior, serial messages, and sensor inputs before wiring real hardware.',
  },
] as const;

export function AuthLanding({ onOpenVerify }: { onOpenVerify?: () => void }) {
  const {
    signInWithGoogle,
    cancelSignIn,
    isInIframe,
    isSigningIn,
    signInWaitingLong,
    authError,
    authErrorNeedsNewTab,
  } = useAuth();
  const [imageFailed, setImageFailed] = useState(false);
  const openInNewTabUrl = typeof window !== 'undefined' ? window.location.href : '/';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: Brand wordmark — 3 nav links — 1 primary action */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            ElectroLab 360
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#roadmap"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Roadmap
            </a>
            <a
              href="#workflow"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Workflow
            </a>
            <a
              href="#principles"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Principles
            </a>
            {onOpenVerify && (
              <button
                type="button"
                onClick={onOpenVerify}
                className="inline-flex items-center gap-1.5 text-sky-700 hover:text-sky-900 transition-colors whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="w-4 h-4" />
                Verify Certificate
              </button>
            )}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={signInWithGoogle}
              disabled={isSigningIn}
              className="px-4 py-2 text-sm font-medium text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {isSigningIn ? 'Signing in...' : 'Sign In'}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split */}
        <section className="max-w-6xl mx-auto px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-slate-500 mb-3">
                Arduino Uno workbench · Phase 1 foundation
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900 leading-[1.08] text-balance mb-5">
                Design circuits, write code, and test ideas before wiring hardware.
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-xl mb-8">
                ElectroLab 360 gives students and engineers one private workspace to save
                electronics projects, sketch Arduino firmware, and prepare builds with confidence.
              </p>

              {authError && (
                <div
                  role="alert"
                  className="mb-5 flex flex-col gap-2.5 p-3.5 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg max-w-md"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                    <span>{authError}</span>
                  </div>
                  {authErrorNeedsNewTab && (
                    <a
                      href={openInNewTabUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-900 bg-white border border-red-300 hover:bg-red-100/60 rounded-md transition-colors"
                    >
                      Open app in a new tab
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  disabled={isSigningIn}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-medium text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{isSigningIn ? 'Connecting account...' : 'Continue with Google'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                {isSigningIn && (
                  <button
                    type="button"
                    onClick={cancelSignIn}
                    className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Cancel
                  </button>
                )}
                {isInIframe && !authErrorNeedsNewTab && (
                  <a
                    href={openInNewTabUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Open in new tab
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {isSigningIn && signInWaitingLong && (
                <div className="mt-3 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5 max-w-md leading-relaxed flex flex-col gap-2">
                  <p>
                    {isInIframe
                      ? 'Waiting for the Google sign-in popup. Embedded preview windows often block or break sign-in popups.'
                      : 'Waiting for the Google sign-in popup. If you do not see it, check for a blocked popup icon or look behind this window.'}
                  </p>
                  <a
                    href={openInNewTabUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="self-start inline-flex items-center gap-1 font-medium text-amber-900 underline underline-offset-2 hover:text-amber-950"
                  >
                    Open app in a new tab instead
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}

              {isInIframe && !isSigningIn && !authError && (
                <p className="mt-3 text-xs text-slate-600 max-w-md leading-relaxed">
                  Tip: If Google sign-in gets stuck inside this preview window, use{' '}
                  <a
                    href={openInNewTabUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-sky-700 underline underline-offset-2 hover:text-sky-900"
                  >
                    Open in new tab
                  </a>{' '}
                  and sign in from there.
                </p>
              )}

              <p className="mt-4 text-xs text-slate-500 max-w-md leading-relaxed">
                New accounts are created automatically on first sign-in. Each user only sees
                their own saved projects.
              </p>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[16/10] lg:aspect-auto lg:min-h-[380px] relative">
                {!imageFailed ? (
                  <img
                    src={HERO_IMAGE_SRC}
                    alt="Overhead view of an Arduino Uno prototyping board wired to a breadboard with LEDs, resistors, a push button, buzzer, and ultrasonic distance sensor"
                    referrerPolicy="no-referrer"
                    onError={() => setImageFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3 workbench-grid bg-slate-100 p-8 text-center">
                    <Cpu className="w-10 h-10 text-sky-700" />
                    <p className="font-display text-lg font-medium text-slate-800">
                      Arduino Uno Prototyping Workbench
                    </p>
                    <p className="text-sm text-slate-500 max-w-xs">
                      Breadboard, LEDs, resistors, push button, buzzer, and ultrasonic sensor
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-column Phase Release Strip */}
          <div id="roadmap" className="mt-16 pt-12 border-t border-slate-200 scroll-mt-20">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-8">
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
                  First release roadmap
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Built and verified one phase at a time before moving forward.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {ROADMAP_PHASES.map((phase) => (
                <div
                  key={phase.number}
                  className="pt-5 border-t border-slate-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-2 tabular-nums">
                      <span>Phase {phase.number}</span>
                      <span className={phase.state === 'Active' ? 'text-sky-700 font-medium' : ''}>
                        {phase.state}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-slate-900 mb-2">
                      {phase.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {phase.scope}
                    </p>
                  </div>
                  <p className="mt-4 text-xs text-slate-500">
                    Test: {phase.milestone}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Workflow Band */}
        <section id="workflow" className="bg-white border-y border-slate-200 scroll-mt-16">
          <div className="max-w-6xl mx-auto px-6 py-16">
            <div className="max-w-2xl mb-10">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
                How you work in ElectroLab 360
              </h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Every project keeps its metadata, starter sketch, and circuit layout together under your account.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {WORKFLOW_STEPS.map((item) => (
                <div key={item.step}>
                  <h3 className="font-display text-base font-semibold text-slate-900 mb-2">
                    {item.step}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Principles / Engineering Safety Note */}
        <section id="principles" className="max-w-6xl mx-auto px-6 py-14 scroll-mt-16">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4 max-w-3xl">
            <ShieldCheck className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Built for safe learning and private storage
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mt-1">
                Project records are isolated per signed-in user in Cloud Firestore. Simulations
                simplify real-world electronics, so always double-check wiring, voltage ratings,
                and current limits before powering physical hardware.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>ElectroLab 360</span>
          <span>Phase 1: Authentication and Project Dashboard</span>
        </div>
      </footer>
    </div>
  );
}
