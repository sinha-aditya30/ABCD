"""
Inventory Management Module
Handles all inventory operations including stock tracking and reorder suggestions.
"""

import json
import os
from datetime import datetime
from pathlib import Path
from typing import List, Dict, Optional


class InventoryManager:
    """Manages inventory items and stock levels"""
    
    def __init__(self, data_file: str = None):
        """
        Initialize the inventory manager.
        
        Args:
            data_file: Path to the JSON file storing inventory data
        """
        if data_file is None:
            data_dir = Path(__file__).parent.parent / "data"
            data_dir.mkdir(exist_ok=True)
            data_file = data_dir / "inventory.json"
        
        self.data_file = Path(data_file)
        self.inventory: Dict[str, Dict] = {}
        self.load()
    
    def load(self):
        """Load inventory from JSON file"""
        if self.data_file.exists():
            try:
                with open(self.data_file, 'r') as f:
                    data = json.load(f)
                    self.inventory = {item['sku']: item for item in data}
            except (json.JSONDecodeError, KeyError):
                self.inventory = {}
        else:
            self.inventory = {}
    
    def save(self):
        """Save inventory to JSON file"""
        self.data_file.parent.mkdir(parents=True, exist_ok=True)
        items = list(self.inventory.values())
        with open(self.data_file, 'w') as f:
            json.dump(items, f, indent=2)
    
    def list_items(self) -> List[Dict]:
        """
        Get all inventory items.
        
        Returns:
            List of inventory items with all details
        """
        return sorted(
            list(self.inventory.values()),
            key=lambda x: x.get('sku', '')
        )
    
    def get_item(self, sku: str) -> Optional[Dict]:
        """
        Get a specific inventory item by SKU.
        
        Args:
            sku: Stock Keeping Unit identifier
            
        Returns:
            Item dictionary or None if not found
        """
        return self.inventory.get(sku)
    
    def add_or_update_item(
        self,
        sku: str,
        name: str,
        quantity: int,
        reorder_threshold: int = 10,
        reorder_quantity: int = 50
    ) -> Dict:
        """
        Add a new item or update existing item.
        
        Args:
            sku: Stock Keeping Unit identifier
            name: Item name
            quantity: Current quantity
            reorder_threshold: Minimum quantity before reorder
            reorder_quantity: Quantity to reorder
            
        Returns:
            Updated item dictionary
        """
        item = {
            'sku': sku,
            'name': name,
            'quantity': quantity,
            'reorderThreshold': reorder_threshold,
            'reorderQuantity': reorder_quantity,
            'lastUpdated': datetime.utcnow().isoformat()
        }
        
        self.inventory[sku] = item
        self.save()
        return item
    
    def set_quantity(self, sku: str, quantity: int) -> Optional[Dict]:
        """
        Set the quantity for an item.
        
        Args:
            sku: Stock Keeping Unit identifier
            quantity: New quantity
            
        Returns:
            Updated item or None if not found
        """
        if sku not in self.inventory:
            return None
        
        self.inventory[sku]['quantity'] = quantity
        self.inventory[sku]['lastUpdated'] = datetime.utcnow().isoformat()
        self.save()
        return self.inventory[sku]
    
    def adjust_quantity(self, sku: str, delta: int) -> Optional[Dict]:
        """
        Adjust quantity by a delta (positive or negative).
        
        Args:
            sku: Stock Keeping Unit identifier
            delta: Amount to add (positive) or subtract (negative)
            
        Returns:
            Updated item or None if not found
        """
        if sku not in self.inventory:
            return None
        
        current_qty = self.inventory[sku]['quantity']
        new_qty = max(0, current_qty + delta)  # Don't go below 0
        
        return self.set_quantity(sku, new_qty)
    
    def low_stock_items(self) -> List[Dict]:
        """
        Get all items below their reorder threshold.
        
        Returns:
            List of items needing reorder
        """
        return [
            item for item in self.inventory.values()
            if item['quantity'] <= item['reorderThreshold']
        ]
    
    def suggest_reorder(self, sku: str) -> Optional[Dict]:
        """
        Get reorder suggestion for an item.
        
        Args:
            sku: Stock Keeping Unit identifier
            
        Returns:
            Reorder suggestion or None if not needed
        """
        item = self.inventory.get(sku)
        if not item:
            return None
        
        if item['quantity'] <= item['reorderThreshold']:
            return {
                'sku': item['sku'],
                'name': item['name'],
                'currentQty': item['quantity'],
                'threshold': item['reorderThreshold'],
                'suggested': item['reorderQuantity']
            }
        
        return None
    
    def initialize_default_data(self):
        """Initialize with default demo inventory"""
        default_items = [
            {
                'sku': 'BW100',
                'name': 'Bottled Water 500ml',
                'quantity': 120,
                'reorderThreshold': 30,
                'reorderQuantity': 100
            },
            {
                'sku': 'EN201',
                'name': 'Energy Drink',
                'quantity': 45,
                'reorderThreshold': 20,
                'reorderQuantity': 50
            },
            {
                'sku': 'EN202',
                'name': 'Sports Drink',
                'quantity': 8,
                'reorderThreshold': 15,
                'reorderQuantity': 40
            },
            {
                'sku': 'SN301',
                'name': 'Potato Chips',
                'quantity': 60,
                'reorderThreshold': 25,
                'reorderQuantity': 60
            },
            {
                'sku': 'SN302',
                'name': 'Chocolate Bar',
                'quantity': 5,
                'reorderThreshold': 20,
                'reorderQuantity': 50
            },
            {
                'sku': 'INT-SKU',
                'name': 'Instant Noodles',
                'quantity': 5,
                'reorderThreshold': 10,
                'reorderQuantity': 30
            }
        ]
        
        # Only initialize if empty
        if not self.inventory:
            for item in default_items:
                item['lastUpdated'] = datetime.utcnow().isoformat()
                self.inventory[item['sku']] = item
            self.save()
    
    def reset_to_default(self):
        """Reset inventory to default demo state"""
        self.inventory = {}
        self.initialize_default_data()
    
    def delete_item(self, sku: str) -> Optional[Dict]:
        """
        Delete an inventory item.
        
        Args:
            sku: Stock Keeping Unit identifier
            
        Returns:
            Deleted item dictionary or None if not found
        """
        if sku not in self.inventory:
            return None
        
        item = self.inventory.pop(sku)
        self.save()
        return item
