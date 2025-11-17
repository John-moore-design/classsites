"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter, useParams } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AnnotationCanvas } from "@/components/critique/annotation-canvas"

interface Artwork {
  id: string
  title: string
  description: string | null
  imageUrl: string
  category: string
  createdAt: string
  user: {
    id: string
    username: string
    name: string | null
  }
  _count: {
    critiques: number
    likes: number
  }
}

interface Critique {
  id: string
  promptType: string
  textContent: string | null
  annotations: string
  createdAt: string
  user: {
    id: string
    username: string
    name: string | null
  }
  _count: {
    likes: number
  }
}

const promptTypes = [
  { value: "GENERAL_FEEDBACK", label: "General Feedback" },
  { value: "COMPOSITION", label: "Composition" },
  { value: "COLOR_THEORY", label: "Color Theory" },
  { value: "TYPOGRAPHY", label: "Typography" },
  { value: "HIERARCHY", label: "Visual Hierarchy" },
  { value: "USABILITY", label: "Usability (UI/UX)" },
  { value: "FIRST_IMPRESSIONS", label: "First Impressions" },
]

export default function CritiquePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const artworkId = params.id as string

  const [artwork, setArtwork] = useState<Artwork | null>(null)
  const [critiques, setCritiques] = useState<Critique[]>([])
  const [loading, setLoading] = useState(true)
  const [showCritiqueForm, setShowCritiqueForm] = useState(false)
  const [selectedPrompt, setSelectedPrompt] = useState("GENERAL_FEEDBACK")
  const [textFeedback, setTextFeedback] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [canvasData, setCanvasData] = useState("")
  const [selectedCritique, setSelectedCritique] = useState<Critique | null>(null)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login")
    }
  }, [status, router])

  useEffect(() => {
    if (artworkId) {
      fetchArtwork()
      fetchCritiques()
    }
  }, [artworkId])

  const fetchArtwork = async () => {
    try {
      const response = await fetch(`/api/artworks/${artworkId}`)
      if (response.ok) {
        const data = await response.json()
        setArtwork(data)
      }
    } catch (error) {
      console.error("Failed to fetch artwork:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCritiques = async () => {
    try {
      const response = await fetch(`/api/critiques?artworkId=${artworkId}`)
      if (response.ok) {
        const data = await response.json()
        setCritiques(data)
      }
    } catch (error) {
      console.error("Failed to fetch critiques:", error)
    }
  }

  const handleSubmitCritique = async () => {
    if (!canvasData) {
      alert("Please add some annotations before submitting")
      return
    }

    setSubmitting(true)

    try {
      const response = await fetch("/api/critiques", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          artworkId,
          promptType: selectedPrompt,
          textContent: textFeedback || null,
          annotations: canvasData,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to submit critique")
      }

      // Reset form and refresh critiques
      setShowCritiqueForm(false)
      setTextFeedback("")
      setCanvasData("")
      fetchCritiques()
    } catch (error) {
      console.error("Failed to submit critique:", error)
      alert("Failed to submit critique. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-2xl font-semibold text-gray-600">Loading...</div>
      </div>
    )
  }

  if (!artwork) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-semibold text-gray-600 mb-4">
            Artwork not found
          </div>
          <Button onClick={() => router.push("/dashboard")}>
            Back to Gallery
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="outline"
            onClick={() => router.push("/dashboard")}
            className="mb-4"
          >
            ← Back to Gallery
          </Button>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {artwork.title}
            </h1>
            <p className="text-gray-600 mb-4">
              by {artwork.user.name || artwork.user.username} •{" "}
              {formatDate(artwork.createdAt)}
            </p>
            {artwork.description && (
              <p className="text-gray-700 mb-4">{artwork.description}</p>
            )}
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              <span>📁 {artwork.category.replace(/_/g, " ")}</span>
              <span>💬 {artwork._count.critiques} critiques</span>
              <span>❤️ {artwork._count.likes} likes</span>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column - Artwork and Critique Form */}
          <div className="space-y-6">
            {!showCritiqueForm && !selectedCritique && (
              <Card>
                <CardContent className="p-6">
                  <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
                    <Image
                      src={artwork.imageUrl}
                      alt={artwork.title}
                      fill
                      className="object-contain"
                    />
                  </div>
                  <Button
                    onClick={() => setShowCritiqueForm(true)}
                    className="w-full mt-4"
                    size="lg"
                  >
                    Give Critique
                  </Button>
                </CardContent>
              </Card>
            )}

            {showCritiqueForm && (
              <Card>
                <CardHeader>
                  <CardTitle>Create Your Critique</CardTitle>
                  <div className="mt-4">
                    <label className="text-sm font-medium mb-2 block">
                      Critique Focus
                    </label>
                    <select
                      value={selectedPrompt}
                      onChange={(e) => setSelectedPrompt(e.target.value)}
                      className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      {promptTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </CardHeader>
                <CardContent>
                  <AnnotationCanvas
                    imageUrl={artwork.imageUrl}
                    onSave={(data) => setCanvasData(data)}
                  />

                  <div className="mt-4 space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">
                        Written Feedback (Optional)
                      </label>
                      <textarea
                        value={textFeedback}
                        onChange={(e) => setTextFeedback(e.target.value)}
                        placeholder="Add additional written feedback here..."
                        rows={4}
                        className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                      />
                    </div>

                    <div className="flex space-x-2">
                      <Button
                        onClick={handleSubmitCritique}
                        disabled={submitting || !canvasData}
                        className="flex-1"
                      >
                        {submitting ? "Submitting..." : "Submit Critique"}
                      </Button>
                      <Button
                        onClick={() => {
                          setShowCritiqueForm(false)
                          setCanvasData("")
                          setTextFeedback("")
                        }}
                        variant="outline"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {selectedCritique && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Viewing Critique</CardTitle>
                    <Button
                      onClick={() => setSelectedCritique(null)}
                      variant="outline"
                      size="sm"
                    >
                      Close
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <AnnotationCanvas
                    imageUrl={artwork.imageUrl}
                    onSave={() => {}}
                    initialData={selectedCritique.annotations}
                    readOnly={true}
                  />
                  {selectedCritique.textContent && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-semibold mb-2">Written Feedback</h4>
                      <p className="text-gray-700">{selectedCritique.textContent}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Critiques List */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>
                  Critiques ({critiques.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {critiques.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <div className="text-4xl mb-2">💬</div>
                    <p>No critiques yet. Be the first!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {critiques.map((critique) => (
                      <div
                        key={critique.id}
                        className="p-4 border border-gray-200 rounded-lg hover:border-blue-400 cursor-pointer transition-colors"
                        onClick={() => setSelectedCritique(critique)}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <div className="font-semibold text-gray-900">
                              {critique.user.name || critique.user.username}
                            </div>
                            <div className="text-sm text-gray-500">
                              {promptTypes.find(p => p.value === critique.promptType)?.label}
                            </div>
                          </div>
                          <div className="text-sm text-gray-500">
                            {formatDate(critique.createdAt)}
                          </div>
                        </div>
                        {critique.textContent && (
                          <p className="text-sm text-gray-700 line-clamp-2 mb-2">
                            {critique.textContent}
                          </p>
                        )}
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span>❤️ {critique._count.likes} likes</span>
                          <span className="text-blue-600">Click to view annotations →</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
