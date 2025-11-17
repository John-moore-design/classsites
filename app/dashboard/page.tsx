"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"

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

const categories = [
  { value: "ALL", label: "All Categories" },
  { value: "ILLUSTRATION", label: "Illustration" },
  { value: "GRAPHIC_DESIGN", label: "Graphic Design" },
  { value: "UI_UX", label: "UI/UX Design" },
  { value: "CONCEPT_ART", label: "Concept Art" },
  { value: "CHARACTER_DESIGN", label: "Character Design" },
  { value: "PHOTOGRAPHY", label: "Photography" },
  { value: "OTHER", label: "Other" },
]

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [artworks, setArtworks] = useState<Artwork[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState("ALL")

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login")
    }
  }, [status, router])

  useEffect(() => {
    fetchArtworks()
  }, [selectedCategory])

  const fetchArtworks = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (selectedCategory !== "ALL") {
        params.append("category", selectedCategory)
      }

      const response = await fetch(`/api/artworks?${params}`)
      if (response.ok) {
        const data = await response.json()
        setArtworks(data)
      }
    } catch (error) {
      console.error("Failed to fetch artworks:", error)
    } finally {
      setLoading(false)
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-semibold text-gray-600">Loading...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Artwork Gallery</h1>
            <p className="text-gray-600 mt-1">
              Browse and critique community submissions
            </p>
          </div>
          <Link href="/submit">
            <Button size="lg">
              Submit Artwork
            </Button>
          </Link>
        </div>

        {/* Category Filter */}
        <div className="mb-8 overflow-x-auto">
          <div className="flex space-x-2 pb-2">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat.value
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Artwork Grid */}
        {artworks.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🎨</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No artworks yet
            </h3>
            <p className="text-gray-500 mb-4">
              Be the first to share your work!
            </p>
            <Link href="/submit">
              <Button>Submit Artwork</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {artworks.map((artwork) => (
              <Link
                key={artwork.id}
                href={`/critique/${artwork.id}`}
                className="group"
              >
                <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow">
                  <div className="relative aspect-square bg-gray-100">
                    <Image
                      src={artwork.imageUrl}
                      alt={artwork.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-lg text-gray-900 mb-1 line-clamp-1">
                      {artwork.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-3">
                      by {artwork.user.name || artwork.user.username}
                    </p>
                    {artwork.description && (
                      <p className="text-sm text-gray-500 line-clamp-2 mb-3">
                        {artwork.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span className="flex items-center">
                        💬 {artwork._count.critiques} critiques
                      </span>
                      <span className="flex items-center">
                        ❤️ {artwork._count.likes}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
