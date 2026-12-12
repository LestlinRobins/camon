import { useEffect, useState } from 'react';
import { Check, Copy, Eye, Pencil, Printer, Send, Share2 } from 'lucide-react';
import { CallSheetView } from './components/CallSheetView';
import { EditorView } from './components/EditorView';
import type { CallSheet, PrintDetails } from './types';
import {
  createEmptyCallSheet,
  createSampleCallSheet,
  decodeSheetFromHash,
  encodeSheetToShareUrl,
  loadFromStorage,
  saveToStorage,
} from './utils/callSheet';

type ViewMode = 'edit' | 'sheet';

const PRINT_STORAGE_KEY = 'tiny-call-sheet:print:v1';

function loadPrintDetails(): PrintDetails {
  try {
    const raw = localStorage.getItem(PRINT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PrintDetails>;
      return {
        productionCompany: typeof parsed.productionCompany === 'string' ? parsed.productionCompany : '',
        director: typeof parsed.director === 'string' ? parsed.director : '',
        setContact: typeof parsed.setContact === 'string' ? parsed.setContact : '',
        notes: typeof parsed.notes === 'string' ? parsed.notes : '',
      };
    }
  } catch {
    // Ignore storage errors
  }
  return { productionCompany: 'Pauly Jr. Pictures', director: '', setContact: '', notes: '' };
}

function getInitialState(): { sheet: CallSheet; isShared: boolean; mode: ViewMode } {
  const fromHash = decodeSheetFromHash(window.location.hash);
  if (fromHash) {
    return { sheet: fromHash, isShared: true, mode: 'sheet' };
  }
  const saved = loadFromStorage();
  if (saved) {
    return { sheet: saved, isShared: false, mode: 'edit' };
  }
  return { sheet: createSampleCallSheet(), isShared: false, mode: 'edit' };
}

export function App() {
  const initial = getInitialState();
  const [sheet, setSheet] = useState<CallSheet>(initial.sheet);
  const [isSharedView, setIsSharedView] = useState<boolean>(initial.isShared);
  const [mode, setMode] = useState<ViewMode>(initial.mode);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [printDetails, setPrintDetails] = useState<PrintDetails>(loadPrintDetails);

  useEffect(() => {
    try {
      localStorage.setItem(PRINT_STORAGE_KEY, JSON.stringify(printDetails));
    } catch {
      // Ignore storage errors
    }
  }, [printDetails]);

  useEffect(() => {
    if (!isSharedView) {
      saveToStorage(sheet);
    }
  }, [sheet, isSharedView]);

  useEffect(() => {
    const onHashChange = () => {
      const fromHash = decodeSheetFromHash(window.location.hash);
      if (fromHash) {
        setSheet(fromHash);
        setIsSharedView(true);
        setMode('sheet');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleOpenShareModal = () => {
    setCopied(false);
    setShareUrl(encodeSheetToShareUrl(sheet));
  };

  const handleCopyShareLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt('Copy this phone-friendly call sheet link:', shareUrl);
    }
  };

  const handleNativeShare = async () => {
    if (!shareUrl || typeof navigator.share !== 'function') return;
    try {
      await navigator.share({
        title: sheet.title.trim() || 'Call Sheet',
        text: 'Here is the call sheet for the shoot:',
        url: shareUrl,
      });
    } catch {
      // User cancelled native share
    }
  };

  const handleEditCopy = () => {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    setIsSharedView(false);
    setMode('edit');
    saveToStorage(sheet);
  };

  const handleNewSheet = () => {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    const fresh = createEmptyCallSheet();
    setSheet(fresh);
    saveToStorage(fresh);
    setIsSharedView(false);
    setMode('edit');
  };

  return (
    <div className="app-shell">
      <header className="topbar no-print">
        <div className="topbar-inner">
          <div className="brand">
            <span className="brand-name">CamON</span>
          </div>

          {!isSharedView && (
            <nav className="segmented" aria-label="View mode">
              <button
                type="button"
                className={`segmented-btn ${mode === 'edit' ? 'active' : ''}`}
                onClick={() => setMode('edit')}
                aria-pressed={mode === 'edit'}
                aria-label="Edit call sheet"
                title="Edit"
              >
                <Pencil size={15} aria-hidden="true" />
                <span className="hide-xs">Edit</span>
              </button>
              <button
                type="button"
                className={`segmented-btn ${mode === 'sheet' ? 'active' : ''}`}
                onClick={() => setMode('sheet')}
                aria-pressed={mode === 'sheet'}
                aria-label="View call sheet"
                title="Call Sheet"
              >
                <Eye size={15} aria-hidden="true" />
                <span className="hide-xs">Call Sheet</span>
              </button>
            </nav>
          )}

          <div className="topbar-actions">
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={handleOpenShareModal}
              title="Share a link anyone can open on their phone"
              aria-label="Share link"
            >
              <Send size={15} aria-hidden="true" />
              <span className="hide-xs">Share Link</span>
            </button>

            <button
              type="button"
              className="btn btn-sm btn-outline btn-icon-only-mobile"
              onClick={() => setShowPrintModal(true)}
              title="Print or save as PDF"
              aria-label="Print or save as PDF"
            >
              <Printer size={15} aria-hidden="true" />
              <span className="hide-xs">Print</span>
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        {isSharedView && (
          <div className="shared-banner no-print" role="status">
            <span>Viewing a shared call sheet.</span>
            <div className="shared-banner-actions">
              <button type="button" className="btn btn-sm btn-outline" onClick={handleEditCopy}>
                Edit a Copy
              </button>
              <button type="button" className="btn btn-sm btn-ghost" onClick={handleNewSheet}>
                New Sheet
              </button>
            </div>
          </div>
        )}

        {mode === 'edit' && !isSharedView ? (
          <EditorView
            sheet={sheet}
            onChange={setSheet}
            onLoadSample={() => setSheet(createSampleCallSheet())}
            onClear={() => setSheet(createEmptyCallSheet())}
            onPreview={() => setMode('sheet')}
          />
        ) : (
          <CallSheetView sheet={sheet} printDetails={printDetails} />
        )}
      </main>

      {shareUrl && (
        <div
          className="modal-backdrop no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-sheet-title"
          onClick={() => setShareUrl(null)}
          onKeyDown={(e) => e.key === 'Escape' && setShareUrl(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 id="share-sheet-title" className="modal-title">
              Share Call Sheet
            </h3>
            <p className="modal-body">
              Anyone with this link can view the schedule on their phone (no sign-in needed).
            </p>
            <input
              type="text"
              readOnly
              value={shareUrl}
              aria-label="Shareable call sheet URL"
              className="share-url-input input-mono"
              onClick={(e) => e.currentTarget.select()}
            />
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setShareUrl(null)}
              >
                Close
              </button>
              {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={handleNativeShare}
                >
                  <Share2 size={14} aria-hidden="true" />
                  <span>Share…</span>
                </button>
              )}
              <button
                type="button"
                className={`btn ${copied ? 'btn-success' : 'btn-dark'}`}
                onClick={handleCopyShareLink}
              >
                {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                <span>{copied ? 'Copied!' : 'Copy Link'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {showPrintModal && (
        <div
          className="modal-backdrop no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="print-sheet-title"
          onClick={() => setShowPrintModal(false)}
          onKeyDown={(e) => e.key === 'Escape' && setShowPrintModal(false)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 id="print-sheet-title" className="modal-title">
              Print Call Sheet
            </h3>
            <p className="modal-body">
              Optional production details for the formal printed header:
            </p>
            <div className="print-modal-fields">
              <label className="field">
                <span className="field-label">Production Company</span>
                <input
                  type="text"
                  value={printDetails.productionCompany}
                  onChange={(e) =>
                    setPrintDetails({ ...printDetails, productionCompany: e.target.value })
                  }
                  placeholder="e.g. Pauly Jr. Pictures"
                />
              </label>
              <label className="field">
                <span className="field-label">Director / 1st AD</span>
                <input
                  type="text"
                  value={printDetails.director}
                  onChange={(e) =>
                    setPrintDetails({ ...printDetails, director: e.target.value })
                  }
                  placeholder="e.g. Alphonse Puthren"
                />
              </label>
              <label className="field">
                <span className="field-label">Set Contact / Phone</span>
                <input
                  type="text"
                  value={printDetails.setContact}
                  onChange={(e) =>
                    setPrintDetails({ ...printDetails, setContact: e.target.value })
                  }
                  placeholder="e.g. +91 98470 12345"
                />
              </label>
              <label className="field">
                <span className="field-label">Notes (optional)</span>
                <input
                  type="text"
                  value={printDetails.notes}
                  onChange={(e) =>
                    setPrintDetails({ ...printDetails, notes: e.target.value })
                  }
                  placeholder="e.g. Parking near Fort Kochi Jetty, rain gear advised"
                />
              </label>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setShowPrintModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-dark"
                onClick={() => {
                  setShowPrintModal(false);
                  if (mode !== 'sheet') {
                    setMode('sheet');
                    window.setTimeout(() => window.print(), 100);
                  } else {
                    window.setTimeout(() => window.print(), 50);
                  }
                }}
              >
                <Printer size={14} aria-hidden="true" />
                <span>Print / Save PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
