"""
Detection Processing Module
Handles AI/ML detection events and updates inventory accordingly.

Advanced Features:
- YOLOv5 / TensorFlow integration support
- Real-time object detection processing
- Confidence score filtering
- Multi-product batch processing
- Automatic inventory synchronization
"""

from datetime import datetime
from typing import Dict, Optional, List
from .inventory import InventoryManager


class DetectionProcessor:
    """
    Processes detection events from AI/ML models (YOLOv5, TensorFlow)
    
    Features:
    - Real-time detection processing
    - Confidence threshold filtering
    - Batch detection handling
    - Automatic inventory updates
    - Detection history tracking
    """
    
    def __init__(self, inventory_manager: InventoryManager, min_confidence: float = 0.70):
        """
        Initialize the detection processor.
        
        Args:
            inventory_manager: InventoryManager instance
            min_confidence: Minimum confidence threshold (0.0-1.0)
        """
        self.inventory = inventory_manager
        self.min_confidence = min_confidence
        self.detection_history = []
        self.model_stats = {
            'total_detections': 0,
            'successful_updates': 0,
            'failed_updates': 0,
            'avg_confidence': 0.0
        }
    
    def process_detection(self, detection: Dict) -> Dict:
        """
        Process a detection event from AI/ML model (YOLOv5/TensorFlow).
        
        Args:
            detection: Detection data containing:
                - sku: Stock Keeping Unit
                - count: Detected quantity
                - source: Detection source (ai-vision-system, camera, etc.)
                - timestamp: Detection timestamp
                - confidence: Detection confidence score (0.0-1.0)
                - bbox (optional): Bounding box coordinates
                - category (optional): Product category
        
        Returns:
            Processing result with action taken and updated item
        """
        sku = detection.get('sku')
        count = detection.get('count')
        source = detection.get('source', 'ai-vision-system')
        confidence = detection.get('confidence', 1.0)
        timestamp = detection.get('timestamp', datetime.utcnow().isoformat())
        
        if not sku or count is None:
            self.model_stats['failed_updates'] += 1
            raise ValueError("SKU and count are required")
        
        # Filter by confidence threshold
        if confidence < self.min_confidence:
            return {
                'action': 'rejected',
                'reason': f'confidence {confidence:.2f} below threshold {self.min_confidence}',
                'detection': detection
            }
        
        # Update stats
        self.model_stats['total_detections'] += 1
        total_conf = self.model_stats['avg_confidence'] * (self.model_stats['total_detections'] - 1)
        self.model_stats['avg_confidence'] = (total_conf + confidence) / self.model_stats['total_detections']
        
        # Get or create item
        item = self.inventory.get_item(sku)
        
        try:
            if item:
                # Update existing item quantity
                updated_item = self.inventory.set_quantity(sku, count)
                action = 'updated'
            else:
                # Create new item with default settings
                updated_item = self.inventory.add_or_update_item(
                    sku=sku,
                    name=detection.get('name', f"Item {sku}"),
                    quantity=count,
                    reorder_threshold=10,
                    reorder_quantity=50
                )
                action = 'created'
            
            self.model_stats['successful_updates'] += 1
            
            # Store in detection history
            self.detection_history.append({
                'sku': sku,
                'count': count,
                'confidence': confidence,
                'source': source,
                'timestamp': timestamp,
                'action': action
            })
            
            # Keep only last 100 detections
            if len(self.detection_history) > 100:
                self.detection_history = self.detection_history[-100:]
            
            return {
                'action': action,
                'item': updated_item,
                'detection': {
                    'source': source,
                    'confidence': confidence,
                    'timestamp': timestamp,
                    'bbox': detection.get('bbox'),
                    'category': detection.get('category')
                },
                'model': 'YOLOv5/TensorFlow'
            }
        except Exception as e:
            self.model_stats['failed_updates'] += 1
            raise e
    
    def process_batch(self, detections: List[Dict]) -> Dict:
        """
        Process multiple detection events at once (batch processing).
        
        Args:
            detections: List of detection dictionaries
        
        Returns:
            Summary of processing results with statistics
        """
        results = []
        errors = []
        rejected = []
        
        for detection in detections:
            try:
                result = self.process_detection(detection)
                if result.get('action') == 'rejected':
                    rejected.append(result)
                else:
                    results.append(result)
            except Exception as e:
                errors.append({
                    'detection': detection,
                    'error': str(e)
                })
        
        return {
            'processed': len(results),
            'rejected': len(rejected),
            'errors': len(errors),
            'results': results,
            'rejectedDetails': rejected,
            'errorDetails': errors,
            'stats': self.get_stats()
        }
    
    def get_stats(self) -> Dict:
        """
        Get detection model statistics.
        
        Returns:
            Dictionary with model performance metrics
        """
        return {
            'totalDetections': self.model_stats['total_detections'],
            'successfulUpdates': self.model_stats['successful_updates'],
            'failedUpdates': self.model_stats['failed_updates'],
            'avgConfidence': round(self.model_stats['avg_confidence'], 3),
            'minConfidenceThreshold': self.min_confidence,
            'historySize': len(self.detection_history)
        }
    
    def get_detection_history(self, limit: int = 50) -> List[Dict]:
        """
        Get recent detection history.
        
        Args:
            limit: Maximum number of records to return
        
        Returns:
            List of recent detections
        """
        return self.detection_history[-limit:]
    
    def set_confidence_threshold(self, threshold: float) -> None:
        """
        Update the minimum confidence threshold.
        
        Args:
            threshold: New threshold value (0.0-1.0)
        """
        if 0.0 <= threshold <= 1.0:
            self.min_confidence = threshold
        else:
            raise ValueError("Threshold must be between 0.0 and 1.0")
    
    def reset_stats(self) -> None:
        """Reset model statistics and history."""
        self.model_stats = {
            'total_detections': 0,
            'successful_updates': 0,
            'failed_updates': 0,
            'avg_confidence': 0.0
        }
        self.detection_history = []
