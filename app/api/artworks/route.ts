import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authConfig } from "@/lib/auth/config"
import { prisma } from "@/lib/prisma/client"
import { z } from "zod"

const artworkSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().max(1000).optional(),
  imageUrl: z.string(),
  imageKey: z.string(),
  category: z.enum([
    "ILLUSTRATION",
    "GRAPHIC_DESIGN",
    "UI_UX",
    "CONCEPT_ART",
    "CHARACTER_DESIGN",
    "PHOTOGRAPHY",
    "OTHER"
  ]),
  tags: z.string().optional(),
})

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authConfig)

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const body = await req.json()
    const data = artworkSchema.parse(body)

    const artwork = await prisma.artwork.create({
      data: {
        ...data,
        userId: (session.user as any).id,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true,
            avatarUrl: true,
          }
        }
      }
    })

    return NextResponse.json(artwork, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Artwork creation error:", error)
    return NextResponse.json(
      { error: "Failed to create artwork" },
      { status: 500 }
    )
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const category = searchParams.get("category")
    const userId = searchParams.get("userId")

    const where: any = {}

    if (category && category !== "ALL") {
      where.category = category
    }

    if (userId) {
      where.userId = userId
    }

    const artworks = await prisma.artwork.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true,
            avatarUrl: true,
          }
        },
        _count: {
          select: {
            critiques: true,
            likes: true,
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      },
      take: 50
    })

    return NextResponse.json(artworks)
  } catch (error) {
    console.error("Artworks fetch error:", error)
    return NextResponse.json(
      { error: "Failed to fetch artworks" },
      { status: 500 }
    )
  }
}
