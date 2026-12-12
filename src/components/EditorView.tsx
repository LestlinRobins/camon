import { useState, type FormEvent } from 'react';
import { Check, Clapperboard, FileText, MapPin, Pencil, Plus, RotateCcw, Trash2, Users } from 'lucide-react';
import type { CallSheet, CastMember, Scene } from '../types';
import { formatTime12h, generateId, parseTimeToMinutes } from '../utils/callSheet';

interface EditorViewProps {
  sheet: CallSheet;
  onChange: (next: CallSheet) => void;
  onLoadSample: () => void;
  onClear: () => void;
  onPreview: () => void;
}

export function EditorView({
  sheet,
  onChange,
  onLoadSample,
  onClear,
  onPreview,
}: EditorViewProps) {
  const [sceneNumber, setSceneNumber] = useState('');
  const [sceneDesc, setSceneDesc] = useState('');
  const [sceneTime, setSceneTime] = useState('08:00');

  const [castName, setCastName] = useState('');
  const [castCharacter, setCastCharacter] = useState('');
  const [castTime, setCastTime] = useState('07:00');

  const [confirmClear, setConfirmClear] = useState(false);
  const [editingSceneId, setEditingSceneId] = useState<string | null>(null);
  const [editingCastId, setEditingCastId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<
    { kind: 'scene'; item: Scene } | { kind: 'cast'; item: CastMember } | null
  >(null);

  const handleAddScene = (e: FormEvent) => {
    e.preventDefault();
    if (!sceneNumber.trim() && !sceneDesc.trim()) return;

    const newScene: Scene = {
      id: generateId(),
      sceneNumber: sceneNumber.trim(),
      description: sceneDesc.trim(),
      time: sceneTime || sheet.generalCallTime || '08:00',
    };

    onChange({
      ...sheet,
      scenes: [...sheet.scenes, newScene],
    });
    setSceneNumber('');
    setSceneDesc('');
  };

  const handleUpdateScene = (id: string, patch: Partial<Scene>) => {
    onChange({
      ...sheet,
      scenes: sheet.scenes.map((sc) => (sc.id === id ? { ...sc, ...patch } : sc)),
    });
  };

  const handleRemoveScene = (id: string) => {
    onChange({
      ...sheet,
      scenes: sheet.scenes.filter((sc) => sc.id !== id),
    });
  };

  const handleAddCast = (e: FormEvent) => {
    e.preventDefault();
    if (!castName.trim() && !castCharacter.trim()) return;

    const newMember: CastMember = {
      id: generateId(),
      name: castName.trim(),
      character: castCharacter.trim(),
      callTime: castTime || sheet.generalCallTime || '07:00',
    };

    onChange({
      ...sheet,
      cast: [...sheet.cast, newMember],
    });
    setCastName('');
    setCastCharacter('');
  };

  const handleUpdateCast = (id: string, patch: Partial<CastMember>) => {
    onChange({
      ...sheet,
      cast: sheet.cast.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    });
  };

  const handleRemoveCast = (id: string) => {
    onChange({
      ...sheet,
      cast: sheet.cast.filter((m) => m.id !== id),
    });
  };

  const sortedScenes = [...sheet.scenes].sort(
    (a, b) => parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time),
  );
  const sortedCast = [...sheet.cast].sort(
    (a, b) => parseTimeToMinutes(a.callTime) - parseTimeToMinutes(b.callTime),
  );

  return (
    <div className="editor-stack">
      {/* Shoot Day Details */}
      <section className="panel" aria-labelledby="shoot-day-heading">
        <div className="panel-header">
          <div className="panel-title-row">
            <MapPin size={16} className="panel-icon" aria-hidden="true" />
            <h2 id="shoot-day-heading">Shoot Day</h2>
          </div>
          <span className="autosave-hint">Saved locally</span>
        </div>

        <div className="field-grid">
          <label className="field field-full">
            <span className="field-label">Production / Shoot Day (optional)</span>
            <input
              type="text"
              value={sheet.title}
              onChange={(e) => onChange({ ...sheet, title: e.target.value })}
              placeholder="e.g. KOCHI EXPRESS - Day 4"
            />
          </label>

          <label className="field">
            <span className="field-label">Shoot Date</span>
            <input
              type="date"
              value={sheet.date}
              onChange={(e) => onChange({ ...sheet, date: e.target.value })}
            />
          </label>

          <label className="field">
            <span className="field-label">General Call Time</span>
            <input
              type="time"
              value={sheet.generalCallTime}
              onChange={(e) => onChange({ ...sheet, generalCallTime: e.target.value })}
            />
          </label>

          <label className="field field-full">
            <span className="field-label">Location</span>
            <input
              type="text"
              value={sheet.location}
              onChange={(e) => onChange({ ...sheet, location: e.target.value })}
              placeholder="Address or set name (e.g. 418 Harbor Ave, Brooklyn)"
            />
          </label>
        </div>
      </section>

      {/* Scenes */}
      <section className="panel" aria-labelledby="scenes-heading">
        <div className="panel-header">
          <div className="panel-title-row">
            <Clapperboard size={16} className="panel-icon" aria-hidden="true" />
            <h2 id="scenes-heading">Scenes</h2>
            <span className="count-badge">{sheet.scenes.length}</span>
          </div>
        </div>

        <form className="add-form add-form-scene" onSubmit={handleAddScene}>
          <input
            type="text"
            aria-label="Scene number"
            placeholder="Sc #"
            value={sceneNumber}
            onChange={(e) => setSceneNumber(e.target.value)}
            className="input-mono"
          />
          <input
            type="time"
            aria-label="Scene time"
            value={sceneTime}
            onChange={(e) => setSceneTime(e.target.value)}
            className="input-mono"
          />
          <input
            type="text"
            aria-label="Short scene description"
            placeholder="Short description (e.g. INT. KASHI ART CAFE - Coffee confrontation)"
            value={sceneDesc}
            onChange={(e) => setSceneDesc(e.target.value)}
            className="add-form-wide"
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!sceneNumber.trim() && !sceneDesc.trim()}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Add</span>
          </button>
        </form>

        {sortedScenes.length > 0 ? (
          <ul className="item-list" aria-label="Added scenes">
            {sortedScenes.map((sc) => {
              const isEditing = editingSceneId === sc.id;
              return (
                <li
                  key={sc.id}
                  className={`item-row item-row-scene ${isEditing ? 'item-row-editing' : ''}`}
                >
                  {isEditing ? (
                    <>
                      <input
                        type="text"
                        aria-label="Edit scene number"
                        value={sc.sceneNumber}
                        onChange={(e) => handleUpdateScene(sc.id, { sceneNumber: e.target.value })}
                        onKeyDown={(e) => e.key === 'Enter' && setEditingSceneId(null)}
                        placeholder="Sc #"
                        className="inline-edit-input input-mono"
                        autoFocus
                      />
                      <input
                        type="time"
                        aria-label="Edit scene time"
                        value={sc.time}
                        onChange={(e) => handleUpdateScene(sc.id, { time: e.target.value })}
                        onKeyDown={(e) => e.key === 'Enter' && setEditingSceneId(null)}
                        className="inline-edit-input input-mono"
                      />
                      <input
                        type="text"
                        aria-label="Edit scene description"
                        value={sc.description}
                        onChange={(e) => handleUpdateScene(sc.id, { description: e.target.value })}
                        onKeyDown={(e) => e.key === 'Enter' && setEditingSceneId(null)}
                        placeholder="Scene description"
                        className="inline-edit-input inline-desc"
                      />
                    </>
                  ) : (
                    <>
                      <span className="row-sc-num">{sc.sceneNumber || '-'}</span>
                      <span className="row-time">{formatTime12h(sc.time)}</span>
                      <span className="row-desc">{sc.description || 'Untitled scene'}</span>
                    </>
                  )}
                  <div className="row-actions">
                    <button
                      type="button"
                      className={`btn-icon ${isEditing ? 'btn-icon-done' : ''}`}
                      onClick={() => setEditingSceneId(isEditing ? null : sc.id)}
                      aria-label={isEditing ? 'Done editing scene' : `Edit scene ${sc.sceneNumber || sc.description}`}
                      title={isEditing ? 'Done' : 'Edit'}
                    >
                      {isEditing ? (
                        <>
                          <Check size={14} aria-hidden="true" />
                          <span>Done</span>
                        </>
                      ) : (
                        <Pencil size={15} />
                      )}
                    </button>
                    <button
                      type="button"
                      className="btn-icon-danger"
                      onClick={() => setDeleteTarget({ kind: 'scene', item: sc })}
                      aria-label={`Remove scene ${sc.sceneNumber || sc.description}`}
                      title="Remove scene"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="empty-inline">No scenes added yet. Add your first scene above.</p>
        )}
      </section>

      {/* Cast */}
      <section className="panel" aria-labelledby="cast-heading">
        <div className="panel-header">
          <div className="panel-title-row">
            <Users size={16} className="panel-icon" aria-hidden="true" />
            <h2 id="cast-heading">Cast</h2>
            <span className="count-badge">{sheet.cast.length}</span>
          </div>
        </div>

        <form className="add-form add-form-cast" onSubmit={handleAddCast}>
          <input
            type="text"
            aria-label="Actor name"
            placeholder="Actor name"
            value={castName}
            onChange={(e) => setCastName(e.target.value)}
          />
          <input
            type="text"
            aria-label="Character name"
            placeholder="Character"
            value={castCharacter}
            onChange={(e) => setCastCharacter(e.target.value)}
          />
          <input
            type="time"
            aria-label="Cast call time"
            value={castTime}
            onChange={(e) => setCastTime(e.target.value)}
            className="input-mono"
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!castName.trim() && !castCharacter.trim()}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Add</span>
          </button>
        </form>

        {sortedCast.length > 0 ? (
          <ul className="item-list" aria-label="Added cast">
            {sortedCast.map((member) => {
              const isEditing = editingCastId === member.id;
              return (
                <li
                  key={member.id}
                  className={`item-row item-row-cast ${isEditing ? 'item-row-editing' : ''}`}
                >
                  {isEditing ? (
                    <>
                      <div className="inline-cast-edit">
                        <input
                          type="text"
                          aria-label="Edit actor name"
                          value={member.name}
                          onChange={(e) => handleUpdateCast(member.id, { name: e.target.value })}
                          onKeyDown={(e) => e.key === 'Enter' && setEditingCastId(null)}
                          placeholder="Actor name"
                          className="inline-edit-input"
                          autoFocus
                        />
                        <input
                          type="text"
                          aria-label="Edit character name"
                          value={member.character}
                          onChange={(e) => handleUpdateCast(member.id, { character: e.target.value })}
                          onKeyDown={(e) => e.key === 'Enter' && setEditingCastId(null)}
                          placeholder="Character"
                          className="inline-edit-input"
                        />
                      </div>
                      <input
                        type="time"
                        aria-label="Edit cast call time"
                        value={member.callTime}
                        onChange={(e) => handleUpdateCast(member.id, { callTime: e.target.value })}
                        onKeyDown={(e) => e.key === 'Enter' && setEditingCastId(null)}
                        className="inline-edit-input input-mono"
                      />
                    </>
                  ) : (
                    <>
                      <div className="row-cast-names">
                        <span className="row-actor">{member.name || 'Unnamed Actor'}</span>
                        {member.character && (
                          <span className="row-character">as {member.character}</span>
                        )}
                      </div>
                      <span className="row-time">{formatTime12h(member.callTime)}</span>
                    </>
                  )}
                  <div className="row-actions">
                    <button
                      type="button"
                      className={`btn-icon ${isEditing ? 'btn-icon-done' : ''}`}
                      onClick={() => setEditingCastId(isEditing ? null : member.id)}
                      aria-label={isEditing ? 'Done editing cast member' : `Edit ${member.name || member.character}`}
                      title={isEditing ? 'Done' : 'Edit'}
                    >
                      {isEditing ? (
                        <>
                          <Check size={14} aria-hidden="true" />
                          <span>Done</span>
                        </>
                      ) : (
                        <Pencil size={15} />
                      )}
                    </button>
                    <button
                      type="button"
                      className="btn-icon-danger"
                      onClick={() => setDeleteTarget({ kind: 'cast', item: member })}
                      aria-label={`Remove ${member.name || member.character}`}
                      title="Remove cast member"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="empty-inline">No cast added yet. Add cast members and their call times above.</p>
        )}
      </section>

      {/* Bottom Actions */}
      <div className="editor-footer">
        <div className="editor-footer-left">
          <button type="button" className="btn btn-ghost" onClick={onLoadSample}>
            <FileText size={15} aria-hidden="true" />
            <span>Load Sample</span>
          </button>
          {confirmClear ? (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                onClear();
                setConfirmClear(false);
              }}
              onBlur={() => setConfirmClear(false)}
            >
              Confirm Clear?
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setConfirmClear(true)}
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>

        <button type="button" className="btn btn-dark" onClick={onPreview}>
          View Call Sheet
        </button>
      </div>

      {deleteTarget && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-item-title"
          onClick={() => setDeleteTarget(null)}
          onKeyDown={(e) => e.key === 'Escape' && setDeleteTarget(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 id="delete-item-title" className="modal-title">
              {deleteTarget.kind === 'scene' ? 'Delete Scene?' : 'Delete Cast Member?'}
            </h3>
            <p className="modal-body">
              {deleteTarget.kind === 'scene' ? (
                <>
                  Are you sure you want to delete{' '}
                  <strong>
                    {deleteTarget.item.sceneNumber
                      ? `Scene ${deleteTarget.item.sceneNumber}`
                      : 'this scene'}
                  </strong>
                  {deleteTarget.item.description ? ` - ${deleteTarget.item.description}` : ''}?
                </>
              ) : (
                <>
                  Are you sure you want to delete{' '}
                  <strong>{deleteTarget.item.name || 'this cast member'}</strong>
                  {deleteTarget.item.character ? ` (as ${deleteTarget.item.character})` : ''}?
                </>
              )}
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  if (deleteTarget.kind === 'scene') {
                    handleRemoveScene(deleteTarget.item.id);
                    if (editingSceneId === deleteTarget.item.id) {
                      setEditingSceneId(null);
                    }
                  } else {
                    handleRemoveCast(deleteTarget.item.id);
                    if (editingCastId === deleteTarget.item.id) {
                      setEditingCastId(null);
                    }
                  }
                  setDeleteTarget(null);
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
