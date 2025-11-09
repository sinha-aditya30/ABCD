"""
Audit Trail Module
Records all system events for compliance and debugging.
"""

import json
from datetime import datetime
from pathlib import Path
from typing import List, Dict


class AuditManager:
    """Manages audit trail of system events"""
    
    def __init__(self, data_file: str = None):
        """
        Initialize the audit manager.
        
        Args:
            data_file: Path to the JSON file storing audit events
        """
        if data_file is None:
            data_dir = Path(__file__).parent.parent / "data"
            data_dir.mkdir(exist_ok=True)
            data_file = data_dir / "audit.json"
        
        self.data_file = Path(data_file)
        self.events: List[Dict] = []
        self.load()
    
    def load(self):
        """Load audit events from JSON file"""
        if self.data_file.exists():
            try:
                with open(self.data_file, 'r') as f:
                    self.events = json.load(f)
            except json.JSONDecodeError:
                self.events = []
        else:
            self.events = []
    
    def save(self):
        """Save audit events to JSON file"""
        self.data_file.parent.mkdir(parents=True, exist_ok=True)
        
        # Keep only the last 1000 events to prevent file from growing too large
        if len(self.events) > 1000:
            self.events = self.events[-1000:]
        
        with open(self.data_file, 'w') as f:
            json.dump(self.events, f, indent=2)
    
    def record(self, event: Dict) -> Dict:
        """
        Record an audit event.
        
        Args:
            event: Event data containing:
                - type: Event type (detection, order.created, etc.)
                - payload: Event-specific data
                - result (optional): Operation result
        
        Returns:
            Recorded event with timestamp
        """
        audit_event = {
            'id': len(self.events) + 1,
            'type': event.get('type', 'unknown'),
            'ts': datetime.utcnow().isoformat(),
            'payload': event.get('payload', {}),
            'result': event.get('result')
        }
        
        self.events.append(audit_event)
        self.save()
        return audit_event
    
    def list(self, limit: int = 100) -> List[Dict]:
        """
        Get recent audit events.
        
        Args:
            limit: Maximum number of events to return
        
        Returns:
            List of recent events (newest first)
        """
        return list(reversed(self.events[-limit:]))
    
    def filter_by_type(self, event_type: str, limit: int = 100) -> List[Dict]:
        """
        Get audit events filtered by type.
        
        Args:
            event_type: Event type to filter
            limit: Maximum number of events to return
        
        Returns:
            List of filtered events (newest first)
        """
        filtered = [e for e in self.events if e['type'] == event_type]
        return list(reversed(filtered[-limit:]))
