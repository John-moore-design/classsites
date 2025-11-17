"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface Artwork {
  id: string
  title: string
  imageUrl: string
  category: string
  createdAt: string
  _count: {
    critiques: number
    likes: number
  }
}

export default function ProfilePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [artworks, setArtworks] = useState<Artwork[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login")
    }
  }, [status, router])

  useEffect(() => {
    if (session?.user) {
      fetchUserArtworks()
    }
  }, [session])

  const fetchUserArtworks = async () => {
    try {
      const userId = (session?.user as any)?.id
      const response = await fetch(`/api/artworks?userId=${userId}`)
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
        <div className="text-2xl font-semibold text-gray-600">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-6">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-4xl font-bold">
                  {((session?.user as any)?.username || session?.user?.name || "U")[0].toUpperCase()}
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">
                    {session?.user?.name || (session?.user as any)?.username}
                  </h1>
                  <p className="text-gray-600">@{(session?.user as any)?.username}</p>
                  <p className="text-gray-500 text-sm mt-1">{session?.user?.email}</p>
                  <div className="mt-4 flex items-center space-x-6 text-sm">
                    <div>
                      <span className="font-semibold text-gray-900">{artworks.length}</span>
                      <span className="text-gray-600 ml-1">Artworks</span>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-900">
                        {artworks.reduce((sum, a) => sum + a._count.critiques, 0)}
                      </span>
                      <span className="text-gray-600 ml-1">Critiques Received</span>
                    </div>
                  </div>
                </div>
              </div>
              <Link href="/submit">
                <Button>Submit New Artwork</Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* User's Artworks */}
        <Card>
          <CardHeader>
            <CardTitle>My Artworks</CardTitle>
          </CardHeader>
          <CardContent>
            {artworks.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🎨</div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                  No artworks yet
                </h3>
                <p className="text-gray-500 mb-4">
                  Share your first artwork to start receiving critiques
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
                    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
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
                          {artwork.category.replace(/_/g, " ")}
                        </p>
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <span>💬 {artwork._count.critiques}</span>
                          <span>❤️ {artwork._count.likes}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
