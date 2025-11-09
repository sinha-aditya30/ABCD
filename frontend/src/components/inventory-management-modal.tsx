import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"

interface InventoryItem {
  sku: string
  name: string
  quantity: number
  reorderThreshold: number
  reorderQuantity: number
  lastUpdated?: string
}

interface InventoryManagementModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  item?: InventoryItem | null
  mode: "add" | "edit"
  onSuccess: () => void
}

export default function InventoryManagementModal({
  open,
  onOpenChange,
  item,
  mode,
  onSuccess,
}: InventoryManagementModalProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    sku: "",
    name: "",
    quantity: 0,
    reorderThreshold: 10,
    reorderQuantity: 50,
  })

  useEffect(() => {
    if (mode === "edit" && item) {
      setFormData({
        sku: item.sku,
        name: item.name,
        quantity: item.quantity,
        reorderThreshold: item.reorderThreshold,
        reorderQuantity: item.reorderQuantity,
      })
    } else {
      setFormData({
        sku: "",
        name: "",
        quantity: 0,
        reorderThreshold: 10,
        reorderQuantity: 50,
      })
    }
  }, [mode, item, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      let response
      
      if (mode === "add") {
        response = await fetch("/api/add", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sku: formData.sku,
            name: formData.name,
            qty: formData.quantity,
            min: formData.reorderThreshold,
            reorderQty: formData.reorderQuantity,
          }),
        })
      } else {
        response = await fetch(`/api/inventory/${item?.sku}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formData.name,
            quantity: formData.quantity,
            reorderThreshold: formData.reorderThreshold,
            reorderQuantity: formData.reorderQuantity,
          }),
        })
      }

      if (response.ok) {
        toast({
          title: mode === "add" ? "Item Added" : "Item Updated",
          description: `${formData.name} has been ${mode === "add" ? "added" : "updated"} successfully.`,
        })
        onOpenChange(false)
        onSuccess()
      } else {
        throw new Error("Failed to save item")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to ${mode} item. Please try again.`,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{mode === "add" ? "Add New Item" : "Edit Item"}</DialogTitle>
          <DialogDescription>
            {mode === "add"
              ? "Add a new item to your inventory."
              : "Update the details for this inventory item."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="sku">SKU</Label>
              <Input
                id="sku"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                disabled={mode === "edit"}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="name">Item Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="0"
                  value={formData.quantity}
                  onChange={(e) =>
                    setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })
                  }
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="threshold">Reorder Threshold</Label>
                <Input
                  id="threshold"
                  type="number"
                  min="0"
                  value={formData.reorderThreshold}
                  onChange={(e) =>
                    setFormData({ ...formData, reorderThreshold: parseInt(e.target.value) || 0 })
                  }
                  required
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="reorderQty">Reorder Quantity</Label>
              <Input
                id="reorderQty"
                type="number"
                min="1"
                value={formData.reorderQuantity}
                onChange={(e) =>
                  setFormData({ ...formData, reorderQuantity: parseInt(e.target.value) || 50 })
                }
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : mode === "add" ? "Add Item" : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
