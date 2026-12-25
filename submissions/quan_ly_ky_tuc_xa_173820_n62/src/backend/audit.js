
'use strict';

const path = require('node:path');
const fs = require('node:fs');

class AuditLogger {
  constructor(logFile = null) {
    this.entries = [];
    this.nextId = 1;
    this.logFile = logFile ? path.resolve(logFile) : null;

    this.loadExistingLogs();
  }

  loadExistingLogs() {
    if (!this.logFile) return;

    const directory = path.dirname(this.logFile);
    fs.mkdirSync(directory, { recursive: true });

    if (!fs.existsSync(this.logFile)) return;

    const content = fs.readFileSync(this.logFile, 'utf8');
    const records = content.split(/\r?\n/).filter(line => line.trim());

    records.forEach(line => {
      try {
        const data = JSON.parse(line);
        this.entries.push(data);

        if (typeof data.id === 'number' && data.id >= this.nextId) {
          this.nextId = data.id + 1;
        }
      } catch (error) {
        // Ignore invalid log records
      }
    });
  }

  query({ action = '', outcome = '', actor = '', limit = 100 } = {}) {
    const maxItems = Math.max(1, Math.min(Number(limit) || 100, 500));

    const matchedEntries = this.entries.filter(entry => {
      return (!action || entry.action === action) &&
             (!outcome || entry.outcome === outcome) &&
             (!actor || entry.actor === actor);
    });

    return matchedEntries.slice(0, maxItems);
  }

  record({
    actor,
    role,
    action,
    resource = 'system',
    outcome = 'SUCCESS',
    detail = ''
  }) {
    const newEntry = {
      id: this.nextId,
      timestamp: new Date().toISOString(),
      actor: String(actor || 'anonymous'),
      role: String(role || 'unknown'),
      action: String(action || 'UNKNOWN'),
      resource: String(resource),
      outcome: String(outcome),
      detail: String(detail)
    };

    this.nextId += 1;
    this.entries.unshift(newEntry);

    if (this.entries.length > 1000) {
      this.entries.splice(1000);
    }

    if (this.logFile) {
      const serialized = JSON.stringify(newEntry) + '\n';
      fs.appendFileSync(this.logFile, serialized, 'utf8');
    }

    return newEntry;
  }

  toCSV(limit = 200) {
    const records = this.query({ limit });

    const formatCell = value => {
      const text = String(value ?? '');
      return `"${text.replace(/"/g, '""')}"`;
    };

    const header = '\uFEFFID,Timestamp_UTC,Actor,Role,Action,Resource,Outcome,Detail';

    const csvRows = records.map(item => {
      const values = [
        item.id,
        item.timestamp,
        item.actor,
        item.role,
        item.action,
        item.resource,
        item.outcome,
        item.detail
      ];

      return values.map(formatCell).join(',');
    });

    return [header, ...csvRows].join('\n') + '\n';
  }
}

module.exports = {
  AuditLogger
};
