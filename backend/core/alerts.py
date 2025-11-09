"""
Alerts Management Module
Handles anomaly detection alerts and notifications.
"""

import json
import uuid
from datetime import datetime
from pathlib import Path
from typing import List, Dict, Optional


class AlertManager:
    """Manages alerts and anomaly detection events"""
    
    def __init__(self, data_file: str = None):
        """
        Initialize the alert manager.
        
        Args:
            data_file: Path to the JSON file storing alerts
        """
        if data_file is None:
            data_dir = Path(__file__).parent.parent / "data"
            data_dir.mkdir(exist_ok=True)
            data_file = data_dir / "alerts.json"
        
        self.data_file = Path(data_file)
        self.alerts: List[Dict] = []
        self.load()
    
    def load(self):
        """Load alerts from JSON file"""
        if self.data_file.exists():
            try:
                with open(self.data_file, 'r') as f:
                    self.alerts = json.load(f)
            except json.JSONDecodeError:
                self.alerts = []
        else:
            self.alerts = []
    
    def save(self):
        """Save alerts to JSON file"""
        self.data_file.parent.mkdir(parents=True, exist_ok=True)
        with open(self.data_file, 'w') as f:
            json.dump(self.alerts, f, indent=2)
    
    def create(
        self,
        alert_type: str,
        severity: str,
        message: str,
        sku: str = None,
        metadata: Dict = None
    ) -> Dict:
        """
        Create a new alert.
        
        Args:
            alert_type: Type of alert (anomaly, stockout, theft, etc.)
            severity: Alert severity (low, medium, high, critical)
            message: Alert message
            sku: Related SKU (optional)
            metadata: Additional metadata (optional)
        
        Returns:
            Created alert dictionary
        """
        alert = {
            'id': str(uuid.uuid4()),
            'type': alert_type,
            'severity': severity,
            'message': message,
            'sku': sku,
            'status': 'pending',
            'metadata': metadata or {},
            'createdAt': datetime.utcnow().isoformat(),
            'updatedAt': datetime.utcnow().isoformat(),
            'acknowledgedAt': None,
            'acknowledgedBy': None
        }
        
        self.alerts.insert(0, alert)  # Add to beginning for most recent first
        self.save()
        return alert
    
    def list(
        self,
        status: Optional[str] = None,
        severity: Optional[str] = None,
        alert_type: Optional[str] = None,
        limit: int = 100
    ) -> List[Dict]:
        """
        Get alerts with optional filters.
        
        Args:
            status: Filter by status (pending, acknowledged, resolved)
            severity: Filter by severity (low, medium, high, critical)
            alert_type: Filter by type
            limit: Maximum number of alerts to return
        
        Returns:
            List of alerts
        """
        filtered = self.alerts
        
        if status:
            filtered = [a for a in filtered if a.get('status') == status]
        if severity:
            filtered = [a for a in filtered if a.get('severity') == severity]
        if alert_type:
            filtered = [a for a in filtered if a.get('type') == alert_type]
        
        return filtered[:limit]
    
    def get(self, alert_id: str) -> Optional[Dict]:
        """
        Get a specific alert by ID.
        
        Args:
            alert_id: Alert UUID
        
        Returns:
            Alert dictionary or None if not found
        """
        for alert in self.alerts:
            if alert['id'] == alert_id:
                return alert
        return None
    
    def acknowledge(
        self,
        alert_id: str,
        acknowledged_by: str = "system"
    ) -> Optional[Dict]:
        """
        Acknowledge an alert.
        
        Args:
            alert_id: Alert UUID
            acknowledged_by: User who acknowledged (optional)
        
        Returns:
            Updated alert or None if not found
        """
        for alert in self.alerts:
            if alert['id'] == alert_id:
                alert['status'] = 'acknowledged'
                alert['acknowledgedAt'] = datetime.utcnow().isoformat()
                alert['acknowledgedBy'] = acknowledged_by
                alert['updatedAt'] = datetime.utcnow().isoformat()
                self.save()
                return alert
        return None
    
    def resolve(self, alert_id: str) -> Optional[Dict]:
        """
        Mark alert as resolved.
        
        Args:
            alert_id: Alert UUID
        
        Returns:
            Updated alert or None if not found
        """
        for alert in self.alerts:
            if alert['id'] == alert_id:
                alert['status'] = 'resolved'
                alert['updatedAt'] = datetime.utcnow().isoformat()
                self.save()
                return alert
        return None
    
    def get_pending_count(self) -> int:
        """Get count of pending alerts"""
        return len([a for a in self.alerts if a.get('status') == 'pending'])
    
    def get_critical_count(self) -> int:
        """Get count of critical alerts"""
        return len([a for a in self.alerts if a.get('severity') == 'critical'])
