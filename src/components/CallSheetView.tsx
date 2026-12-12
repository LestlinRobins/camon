import { useState } from 'react';
import { Calendar, Clock, ExternalLink, MapPin } from 'lucide-react';
import type { CallSheet, PrintDetails, TimelineItemKind } from '../types';
import {
  buildTimeline,
  formatDateLong,
  formatTime12h,
  parseTimeToMinutes,
} from '../utils/callSheet';

interface CallSheetViewProps {
  sheet: CallSheet;
  printDetails?: PrintDetails;
}

type FilterMode = 'all' | 'scene' | 'cast';

export function CallSheetView({ sheet, printDetails }: CallSheetViewProps) {
  const [filter, setFilter] = useState<FilterMode>('all');

  const fullTimeline = buildTimeline(sheet);
  const filteredTimeline =
    filter === 'all'
      ? fullTimeline
      : fullTimeline.filter((item) => item.kind === filter || item.kind === 'general');

  const sortedCast = [...sheet.cast].sort(
    (a, b) => parseTimeToMinutes(a.callTime) - parseTimeToMinutes(b.callTime),
  );

  const mapsUrl = sheet.location
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(sheet.location)}`
    : null;

  const badgeClassFor = (kind: TimelineItemKind) => {
    if (kind === 'general') return 'tag tag-general';
    if (kind === 'cast') return 'tag tag-cast';
    return 'tag tag-scene';
  };

  return (
    <>
      <article className="sheet-paper no-print" aria-label="Call Sheet">
      {/* Print-only Production Letterhead */}
      <div className="print-letterhead" aria-hidden="true">
        <div className="print-letterhead-left">
          <div className="print-letterhead-brand">PRODUCTION CALL SHEET</div>
          <div className="print-letterhead-sub">DAILY SHOOT SCHEDULE &amp; CALL TIMES</div>
        </div>
        <div className="print-letterhead-right">
          <div>{formatDateLong(sheet.date)}</div>
          <div>CREW CALL: {formatTime12h(sheet.generalCallTime)}</div>
        </div>
      </div>

      {/* Top Slate Header */}
      <header className="sheet-header">
        <div className="sheet-header-main">
          <h1 className="sheet-title">{sheet.title.trim() || 'Shoot Day Schedule'}</h1>

          <div className="sheet-meta">
            <div className="sheet-meta-item">
              <Calendar size={14} aria-hidden="true" />
              <span>{formatDateLong(sheet.date)}</span>
            </div>

            {sheet.location ? (
              <div className="sheet-meta-item">
                <MapPin size={14} aria-hidden="true" />
                {mapsUrl ? (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="location-link"
                    title="Open location in Google Maps"
                  >
                    <span>{sheet.location}</span>
                    <ExternalLink size={12} className="no-print" aria-hidden="true" />
                  </a>
                ) : (
                  <span>{sheet.location}</span>
                )}
              </div>
            ) : (
              <div className="sheet-meta-item muted">
                <MapPin size={14} aria-hidden="true" />
                <span>Location TBD</span>
              </div>
            )}
          </div>
        </div>

        <div className="general-call-box" aria-label="General Call Time">
          <span className="general-call-label">GENERAL CALL</span>
          <span className="general-call-time">{formatTime12h(sheet.generalCallTime)}</span>
        </div>
      </header>

      {/* Filter Bar */}
      <div className="sheet-toolbar no-print">
        <div className="sheet-section-label">
          <Clock size={14} aria-hidden="true" />
          <span>Schedule </span>
        </div>

        <div className="filter-pills" role="tablist" aria-label="Filter schedule">
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'all'}
            className={`pill ${filter === 'all' ? 'pill-active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({fullTimeline.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'scene'}
            className={`pill ${filter === 'scene' ? 'pill-active' : ''}`}
            onClick={() => setFilter('scene')}
          >
            Scenes ({sheet.scenes.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'cast'}
            className={`pill ${filter === 'cast' ? 'pill-active' : ''}`}
            onClick={() => setFilter('cast')}
          >
            Cast ({sheet.cast.length})
          </button>
        </div>

        <select
          className="filter-select"
          aria-label="Filter schedule"
          value={filter}
          onChange={(e) => setFilter(e.target.value as FilterMode)}
        >
          <option value="all">All ({fullTimeline.length})</option>
          <option value="scene">Scenes ({sheet.scenes.length})</option>
          <option value="cast">Cast ({sheet.cast.length})</option>
        </select>
      </div>

      <div className="print-only-heading">SCHEDULE (TIME ORDER)</div>

      {/* Chronological Timeline */}
      {filteredTimeline.length > 0 ? (
        <ol className="timeline">
          {filteredTimeline.map((item) => (
            <li key={item.id} className={`timeline-row timeline-row-${item.kind}`}>
              <div className="timeline-time">{formatTime12h(item.time)}</div>
              <div className="timeline-body">
                <div className="timeline-top">
                  <span className={badgeClassFor(item.kind)}>{item.label}</span>
                  <span className="timeline-title">{item.title}</span>
                </div>
                {item.subtitle && <div className="timeline-subtitle">{item.subtitle}</div>}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <div className="sheet-empty">
          <p>Nothing scheduled yet. Switch to Edit to add a general call time, scenes, or cast.</p>
        </div>
      )}

      {/* Quick Cast Roster */}
      {sortedCast.length > 0 && (
        <section className="cast-summary" aria-labelledby="cast-roster-heading">
          <h2 id="cast-roster-heading" className="cast-summary-heading">
            Cast Calls
          </h2>
          <div className="cast-grid">
            {sortedCast.map((member) => (
              <div key={member.id} className="cast-card">
                <div className="cast-card-names">
                  <span className="cast-actor">{member.name || 'Unnamed Actor'}</span>
                  {member.character && <span className="cast-role">{member.character}</span>}
                </div>
                <span className="cast-card-time">{formatTime12h(member.callTime)}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Print-only Footer */}
      <footer className="print-footer" aria-hidden="true">
        <span>PLEASE ARRIVE 15 MINUTES PRIOR TO CALL</span>
        <span>{sheet.location || 'LOCATION TBD'}</span>
      </footer>
      </article>

      {/* Formal Print-Only Document */}
      <div className="print-document" aria-hidden="true">
        <header className="print-doc-header">
          <div className="print-doc-brand">
            <div className="print-doc-company">
              {printDetails?.productionCompany.trim() || 'PRODUCTION CALL SHEET'}
            </div>
            <h1 className="print-doc-title">{sheet.title.trim() || 'Shoot Day Schedule'}</h1>
            <div className="print-doc-meta">
              <span>Date: {formatDateLong(sheet.date)}</span>
              <span>Location: {sheet.location || 'TBD'}</span>
            </div>
          </div>
          <div className="print-doc-callbox">
            <div className="print-doc-call-label">GENERAL CREW CALL</div>
            <div className="print-doc-call-time">{formatTime12h(sheet.generalCallTime)}</div>
          </div>
        </header>

        {(printDetails?.director.trim() || printDetails?.setContact.trim()) && (
          <div className="print-doc-crewbar">
            {printDetails?.director.trim() && (
              <span>
                <strong>Director / 1st AD:</strong> {printDetails.director.trim()}
              </span>
            )}
            {printDetails?.setContact.trim() && (
              <span>
                <strong>Set Contact:</strong> {printDetails.setContact.trim()}
              </span>
            )}
          </div>
        )}

        <section className="print-doc-section">
          <h2 className="print-doc-section-title">SCHEDULE (TIME ORDER)</h2>
          <table className="print-doc-table">
            <thead>
              <tr>
                <th style={{ width: '96px' }}>Time</th>
                <th style={{ width: '110px' }}>Item</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {fullTimeline.map((item) => (
                <tr key={item.id}>
                  <td className="print-doc-mono">{formatTime12h(item.time)}</td>
                  <td className="print-doc-mono">{item.label}</td>
                  <td>
                    <strong>{item.title}</strong>
                    {item.subtitle ? ` - ${item.subtitle}` : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {sortedCast.length > 0 && (
          <section className="print-doc-section">
            <h2 className="print-doc-section-title">CAST CALLS</h2>
            <table className="print-doc-table">
              <thead>
                <tr>
                  <th>Actor</th>
                  <th>Character</th>
                  <th style={{ width: '110px' }}>Call Time</th>
                </tr>
              </thead>
              <tbody>
                {sortedCast.map((member) => (
                  <tr key={member.id}>
                    <td>
                      <strong>{member.name || 'Unnamed Actor'}</strong>
                    </td>
                    <td>{member.character || '-'}</td>
                    <td className="print-doc-mono">{formatTime12h(member.callTime)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {printDetails?.notes.trim() && (
          <section className="print-doc-notes">
            <strong>NOTES:</strong> {printDetails.notes.trim()}
          </section>
        )}

        <footer className="print-doc-footer">
          <span>PLEASE ARRIVE 15 MINUTES PRIOR TO CALL</span>
          <span>ALL TIMES LOCAL</span>
        </footer>
      </div>
    </>
  );
}
