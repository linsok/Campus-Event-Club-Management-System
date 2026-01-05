// src/data/attendanceService.js
class AttendanceService {
  constructor() {
    this.STORAGE_KEY = 'attendanceScans';
    this.EVENTS_KEY = 'events';
  }

  getScans() {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  saveScans(scans) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(scans));
  }

  addScan(scanData) {
    const scans = this.getScans();
    scans.push(scanData);
    this.saveScans(scans);
    return scans;
  }

  clearScans() {
    this.saveScans([]);
    return [];
  }

  getScanStats() {
    const scans = this.getScans();
    
    const uniqueAttendees = new Set();
    const eventCounts = {};
    let totalAttendance = 0;
    let totalDuplicates = 0;

    scans.forEach(scan => {
      if (scan.status === 'Attendance recorded') {
        totalAttendance++;
        uniqueAttendees.add(scan.userId || scan.code);
        
        // Count by event
        if (scan.eventId) {
          eventCounts[scan.eventId] = (eventCounts[scan.eventId] || 0) + 1;
        }
      } else if (scan.status === 'Duplicate scan') {
        totalDuplicates++;
      }
    });

    return {
      totalScans: scans.length,
      totalAttendance,
      totalDuplicates,
      uniqueAttendees: uniqueAttendees.size,
      eventCounts
    };
  }

  // Parse QR code data
  parseQRCode(code) {
    const parts = code.split('|');
    const data = {};
    
    parts.forEach(part => {
      const [key, value] = part.split(':');
      if (key && value) {
        data[key.toLowerCase()] = value.trim();
      }
    });

    return {
      eventId: data.event,
      userId: data.user,
      userName: data.name,
      timestamp: data.ts ? parseInt(data.ts) : Date.now()
    };
  }

  // Validate QR code format
  isValidQRCode(code) {
    if (!code) return false;
    
    // Check if it contains basic required fields
    const hasEvent = code.includes('EVENT:');
    const hasUser = code.includes('USER:') || code.includes('NAME:');
    
    return hasEvent && hasUser;
  }

  // Get event name from ID
  getEventName(eventId) {
    const events = JSON.parse(localStorage.getItem(this.EVENTS_KEY) || '[]');
    const event = events.find(e => e.id == eventId);
    return event ? event.title : `Event ${eventId}`;
  }

  // Check for duplicate attendance
  isDuplicateAttendance(code, userId) {
    const scans = this.getScans();
    return scans.some(scan => {
      const parsed = this.parseQRCode(scan.code);
      return parsed.eventId === code.eventId && 
             parsed.userId === userId && 
             scan.status === 'Attendance recorded';
    });
  }
}

export const attendanceService = new AttendanceService();