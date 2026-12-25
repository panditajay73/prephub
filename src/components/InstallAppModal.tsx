import { Download, MoreVertical, PlusSquare, Share, Smartphone, Tablet, X } from 'lucide-react';

interface InstallAppModalProps {
  open: boolean;
  isIos: boolean;
  onClose: () => void;
}

export function InstallAppModal({ open, isIos, onClose }: InstallAppModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-app-modal-title"
    >
      <div
        className="w-full max-w-md rounded-xl border border-[#262629] bg-[#141416] p-5 text-[#EDEDEF] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EDEDEF] font-mono text-sm font-bold text-[#0A0A0B]">
              SH
            </span>
            <div>
              <h2 id="install-app-modal-title" className="text-base font-semibold leading-tight">
                Install PrepHub as an App
              </h2>
              <p className="mt-0.5 text-xs text-[#8E8E93] flex items-center gap-1.5">
                <Smartphone className="h-3 w-3" />
                <Tablet className="h-3 w-3" />
                Works standalone on phone, tablet &amp; desktop
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-[#8E8E93] hover:bg-[#1F1F23] hover:text-white transition"
            aria-label="Close install instructions"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-xs text-[#D4D4D8]">
          {isIos ? (
            <>
              <p className="text-[#8E8E93]">
                On iPhone or iPad (Safari), add PrepHub to your Home Screen to open it fullscreen like
                a native app:
              </p>
              <ol className="space-y-2.5 rounded-lg border border-[#262629] bg-[#0A0A0B] p-3.5">
                <li className="flex items-center gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1F1F23] font-mono text-[10px] font-semibold text-[#EDEDEF]">
                    1
                  </span>
                  <span className="flex items-center gap-1.5">
                    Tap the <Share className="inline h-3.5 w-3.5 text-sky-400" />{' '}
                    <strong className="text-white">Share</strong> button in Safari.
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1F1F23] font-mono text-[10px] font-semibold text-[#EDEDEF]">
                    2
                  </span>
                  <span className="flex items-center gap-1.5">
                    Scroll and tap <PlusSquare className="inline h-3.5 w-3.5 text-emerald-400" />{' '}
                    <strong className="text-white">Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1F1F23] font-mono text-[10px] font-semibold text-[#EDEDEF]">
                    3
                  </span>
                  <span>
                    Tap <strong className="text-white">Add</strong> — launch PrepHub right from your
                    Home Screen.
                  </span>
                </li>
              </ol>
            </>
          ) : (
            <>
              <p className="text-[#8E8E93]">
                If your browser didn&apos;t open the automatic install popup yet, you can install it
                in two taps:
              </p>
              <ol className="space-y-2.5 rounded-lg border border-[#262629] bg-[#0A0A0B] p-3.5">
                <li className="flex items-center gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1F1F23] font-mono text-[10px] font-semibold text-[#EDEDEF]">
                    1
                  </span>
                  <span>
                    Open your browser menu{' '}
                    <MoreVertical className="inline h-3.5 w-3.5 text-[#EDEDEF]" /> (top-right in
                    Chrome/Edge/Samsung Internet).
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1F1F23] font-mono text-[10px] font-semibold text-[#EDEDEF]">
                    2
                  </span>
                  <span>
                    Tap <Download className="inline h-3.5 w-3.5 text-emerald-400" />{' '}
                    <strong className="text-white">Install app</strong> or{' '}
                    <strong className="text-white">Add to Home screen</strong>.
                  </span>
                </li>
              </ol>
              <p className="text-[11px] text-[#8E8E93]">
                Tip: On iPhone or iPad, open this link in <strong className="text-[#D4D4D8]">Safari</strong>{' '}
                and choose <strong className="text-[#D4D4D8]">Share → Add to Home Screen</strong>.
              </p>
            </>
          )}
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-[#EDEDEF] px-4 py-1.5 text-xs font-semibold text-[#0A0A0B] hover:bg-white transition"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
