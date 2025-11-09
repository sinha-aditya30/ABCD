"""
Order Management Module
Handles purchase order creation and tracking.
"""

import json
import uuid
from datetime import datetime
from pathlib import Path
from typing import List, Dict, Optional


class OrderManager:
    """Manages purchase orders"""
    
    def __init__(self, data_file: str = None):
        """
        Initialize the order manager.
        
        Args:
            data_file: Path to the JSON file storing orders
        """
        if data_file is None:
            data_dir = Path(__file__).parent.parent / "data"
            data_dir.mkdir(exist_ok=True)
            data_file = data_dir / "orders.json"
        
        self.data_file = Path(data_file)
        self.orders: List[Dict] = []
        self.load()
    
    def load(self):
        """Load orders from JSON file"""
        if self.data_file.exists():
            try:
                with open(self.data_file, 'r') as f:
                    self.orders = json.load(f)
            except json.JSONDecodeError:
                self.orders = []
        else:
            self.orders = []
    
    def save(self):
        """Save orders to JSON file"""
        self.data_file.parent.mkdir(parents=True, exist_ok=True)
        with open(self.data_file, 'w') as f:
            json.dump(self.orders, f, indent=2)
    
    def create(
        self,
        sku: str,
        quantity: int,
        supplier: str = "Default Supplier",
        reason: str = "restock"
    ) -> Dict:
        """
        Create a new purchase order.
        
        Args:
            sku: Stock Keeping Unit
            quantity: Order quantity
            supplier: Supplier name
            reason: Order reason (auto-reorder, manual-reorder, etc.)
        
        Returns:
            Created order dictionary
        """
        order = {
            'id': str(uuid.uuid4()),
            'sku': sku,
            'quantity': quantity,
            'supplier': supplier,
            'reason': reason,
            'status': 'pending',
            'createdAt': datetime.utcnow().isoformat(),
            'updatedAt': datetime.utcnow().isoformat()
        }
        
        self.orders.append(order)
        self.save()
        return order
    
    def list(self, status: Optional[str] = None) -> List[Dict]:
        """
        Get all orders, optionally filtered by status.
        
        Args:
            status: Filter by status (pending, approved, completed, cancelled)
        
        Returns:
            List of orders
        """
        if status:
            return [o for o in self.orders if o.get('status') == status]
        return self.orders.copy()
    
    def get(self, order_id: str) -> Optional[Dict]:
        """
        Get a specific order by ID.
        
        Args:
            order_id: Order UUID
        
        Returns:
            Order dictionary or None if not found
        """
        for order in self.orders:
            if order['id'] == order_id:
                return order
        return None
    
    def update_status(self, order_id: str, status: str) -> Optional[Dict]:
        """
        Update an order's status.
        
        Args:
            order_id: Order UUID
            status: New status
        
        Returns:
            Updated order or None if not found
        """
        for order in self.orders:
            if order['id'] == order_id:
                order['status'] = status
                order['updatedAt'] = datetime.utcnow().isoformat()
                self.save()
                return order
        return None
