"use client"

import { useEffect, useRef, useState } from "react"
import { fabric } from "fabric"
import { Button } from "@/components/ui/button"

interface AnnotationCanvasProps {
  imageUrl: string
  onSave: (canvasData: string) => void
  initialData?: string
  readOnly?: boolean
}

type Tool = "select" | "pen" | "comment"

export function AnnotationCanvas({
  imageUrl,
  onSave,
  initialData,
  readOnly = false
}: AnnotationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fabricRef = useRef<fabric.Canvas | null>(null)
  const [activeTool, setActiveTool] = useState<Tool>("select")
  const [commentMode, setCommentMode] = useState(false)
  const [comments, setComments] = useState<Array<{ id: string; x: number; y: number; text: string }>>([])

  useEffect(() => {
    if (!canvasRef.current) return

    // Initialize Fabric canvas
    const canvas = new fabric.Canvas(canvasRef.current, {
      width: 800,
      height: 600,
      backgroundColor: "#f5f5f5",
      isDrawingMode: false,
      selection: !readOnly,
    })

    fabricRef.current = canvas

    // Load background image
    fabric.Image.fromURL(imageUrl, (img) => {
      if (!img) return

      // Scale image to fit canvas
      const scale = Math.min(
        canvas.width! / img.width!,
        canvas.height! / img.height!
      )

      img.scale(scale)
      img.set({
        left: (canvas.width! - img.width! * scale) / 2,
        top: (canvas.height! - img.height! * scale) / 2,
        selectable: false,
        evented: false,
      })

      canvas.setBackgroundImage(img, canvas.renderAll.bind(canvas))

      // Load initial data if provided
      if (initialData) {
        try {
          const data = JSON.parse(initialData)
          canvas.loadFromJSON(data, () => {
            canvas.renderAll()
          })
        } catch (error) {
          console.error("Failed to load initial data:", error)
        }
      }
    })

    // Handle comment pin clicks
    if (!readOnly) {
      canvas.on("mouse:down", (e) => {
        if (commentMode && e.pointer) {
          const text = prompt("Enter your comment:")
          if (text) {
            addCommentPin(canvas, e.pointer.x, e.pointer.y, text)
            setCommentMode(false)
            setActiveTool("select")
          }
        }
      })
    }

    return () => {
      canvas.dispose()
    }
  }, [imageUrl, initialData, readOnly])

  useEffect(() => {
    const canvas = fabricRef.current
    if (!canvas || readOnly) return

    switch (activeTool) {
      case "select":
        canvas.isDrawingMode = false
        canvas.selection = true
        setCommentMode(false)
        break
      case "pen":
        canvas.isDrawingMode = true
        canvas.freeDrawingBrush.color = "#ef4444" // red color
        canvas.freeDrawingBrush.width = 3
        canvas.selection = false
        setCommentMode(false)
        break
      case "comment":
        canvas.isDrawingMode = false
        canvas.selection = false
        setCommentMode(true)
        break
    }
  }, [activeTool, readOnly])

  const addCommentPin = (canvas: fabric.Canvas, x: number, y: number, text: string) => {
    const circle = new fabric.Circle({
      left: x - 15,
      top: y - 15,
      radius: 15,
      fill: "#3b82f6",
      stroke: "#fff",
      strokeWidth: 2,
    })

    const label = new fabric.Text("💬", {
      left: x - 8,
      top: y - 12,
      fontSize: 16,
      selectable: false,
    })

    const group = new fabric.Group([circle, label], {
      left: x - 15,
      top: y - 15,
      data: { type: "comment", text },
    })

    canvas.add(group)
    canvas.renderAll()

    // Store comment
    const comment = {
      id: Date.now().toString(),
      x,
      y,
      text,
    }
    setComments(prev => [...prev, comment])
  }

  const handleSave = () => {
    const canvas = fabricRef.current
    if (!canvas) return

    const data = JSON.stringify(canvas.toJSON(["data"]))
    onSave(data)
  }

  const handleClear = () => {
    const canvas = fabricRef.current
    if (!canvas) return

    const confirmation = confirm("Are you sure you want to clear all annotations?")
    if (confirmation) {
      canvas.clear()
      canvas.backgroundColor = "#f5f5f5"

      // Reload background image
      fabric.Image.fromURL(imageUrl, (img) => {
        if (!img) return
        const scale = Math.min(
          canvas.width! / img.width!,
          canvas.height! / img.height!
        )
        img.scale(scale)
        img.set({
          left: (canvas.width! - img.width! * scale) / 2,
          top: (canvas.height! - img.height! * scale) / 2,
          selectable: false,
          evented: false,
        })
        canvas.setBackgroundImage(img, canvas.renderAll.bind(canvas))
      })

      setComments([])
    }
  }

  const handleDelete = () => {
    const canvas = fabricRef.current
    if (!canvas) return

    const activeObjects = canvas.getActiveObjects()
    if (activeObjects.length > 0) {
      activeObjects.forEach(obj => canvas.remove(obj))
      canvas.discardActiveObject()
      canvas.renderAll()
    }
  }

  if (readOnly) {
    return (
      <div className="border border-gray-300 rounded-lg overflow-hidden">
        <canvas ref={canvasRef} />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center space-x-2 p-4 bg-white border border-gray-200 rounded-lg">
        <div className="flex space-x-2 border-r pr-4">
          <Button
            size="sm"
            variant={activeTool === "select" ? "default" : "outline"}
            onClick={() => setActiveTool("select")}
            title="Select tool"
          >
            ↖️ Select
          </Button>
          <Button
            size="sm"
            variant={activeTool === "pen" ? "default" : "outline"}
            onClick={() => setActiveTool("pen")}
            title="Pen tool - Draw freehand"
          >
            ✏️ Pen
          </Button>
          <Button
            size="sm"
            variant={activeTool === "comment" ? "default" : "outline"}
            onClick={() => setActiveTool("comment")}
            title="Comment pin - Click to add a comment"
          >
            💬 Comment
          </Button>
        </div>

        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="outline"
            onClick={handleDelete}
            title="Delete selected"
          >
            🗑️ Delete
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleClear}
            title="Clear all annotations"
          >
            Clear All
          </Button>
        </div>
      </div>

      {/* Canvas */}
      <div className="border border-gray-300 rounded-lg overflow-hidden">
        <canvas ref={canvasRef} />
      </div>

      {/* Comments List */}
      {comments.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h3 className="font-semibold mb-2">Comments</h3>
          <div className="space-y-2">
            {comments.map((comment) => (
              <div key={comment.id} className="p-2 bg-blue-50 rounded text-sm">
                <div className="font-medium text-blue-700">
                  💬 Pin at ({Math.round(comment.x)}, {Math.round(comment.y)})
                </div>
                <div className="text-gray-700 mt-1">{comment.text}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Save Button */}
      <Button onClick={handleSave} className="w-full" size="lg">
        Save Annotations
      </Button>
    </div>
  )
}
