'use strict';

const fs = require('node:fs');
const path = require('node:path');

/**
 * AuditLogger (Chuong 11): Ghi nhat ky co cau truc (JSONL + bo nho) cho moi thao tac quan trong.
 */
class AuditLogger {
  constructor(logFile = null) {
    this.logFile = logFile ? path.resolve(logFile) : null;
    this.entries = [];
    this.nextId = 1;

    if (this.logFile) {
      fs.mkdirSync(path.dirname(this.logFile), { recursive: true });
      if (fs.existsSync(this.logFile)) {
        const lines = fs.readFileSync(this.logFile, 'utf8').split(/\r?\n/).filter(Boolean);
        for (const line of lines) {
          try {
            const parsed = JSON.parse(line);
            this.entries.push(parsed);
            if (typeof parsed.id === 'number' && parsed.id >= this.nextId) {
              this.nextId = parsed.id + 1;
            }
          } catch (_) {
            // Bo qua dong hong
          }
        }
      }
    }
  }

  record({ actor, role, action, resource = 'system', outcome = 'SUCCESS', detail = '' }) {
    const entry = {
      id: this.nextId++,
      timestamp: new Date().toISOString(),
      actor: String(actor || 'anonymous'),
      role: String(role || 'unknown'),
      action: String(action || 'UNKNOWN'),
      resource: String(resource),
      outcome: String(outcome),
      detail: String(detail),
    };
    this.entries.unshift(entry);
    if (this.entries.length > 1000) {
      this.entries.length = 1000;
    }
    if (this.logFile) {
      fs.appendFileSync(this.logFile, JSON.stringify(entry) + '\n', 'utf8');
    }
    return entry;
  }

  query({ action = '', outcome = '', actor = '', limit = 100 } = {}) {
    const maxItems = Math.max(1, Math.min(Number(limit) || 100, 500));
    return this.entries
      .filter((item) => {
        if (action && item.action !== action) return false;
        if (outcome && item.outcome !== outcome) return false;
        if (actor && item.actor !== actor) return false;
        return true;
      })
      .slice(0, maxItems);
  }

  toCSV(limit = 200) {
    const rows = this.query({ limit });
    const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const lines = ['\uFEFFID,Timestamp_UTC,Actor,Role,Action,Resource,Outcome,Detail'];
    for (const r of rows) {
      lines.push(
        [r.id, r.timestamp, r.actor, r.role, r.action, r.resource, r.outcome, r.detail]
          .map(escape)
          .join(',')
      );
    }
    return lines.join('\n') + '\n';
  }
}

module.exports = { AuditLogger };