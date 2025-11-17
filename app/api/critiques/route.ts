import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authConfig } from "@/lib/auth/config"
import { prisma } from "@/lib/prisma/client"
import { z } from "zod"

const critiqueSchema = z.object({
  artworkId: z.string(),
  promptType: z.enum([
    "GENERAL_FEEDBACK",
    "COMPOSITION",
    "COLOR_THEORY",
    "TYPOGRAPHY",
    "HIERARCHY",
    "USABILITY",
    "FIRST_IMPRESSIONS"
  ]),
  textContent: z.string().optional(),
  annotations: z.string(), // JSON string of Fabric.js canvas data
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
    const data = critiqueSchema.parse(body)

    // Check if artwork exists
    const artwork = await prisma.artwork.findUnique({
      where: { id: data.artworkId }
    })

    if (!artwork) {
      return NextResponse.json(
        { error: "Artwork not found" },
        { status: 404 }
      )
    }

    const critique = await prisma.critique.create({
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
        },
        _count: {
          select: {
            likes: true,
            evaluations: true,
          }
        }
      }
    })

    return NextResponse.json(critique, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Critique creation error:", error)
    return NextResponse.json(
      { error: "Failed to create critique" },
      { status: 500 }
    )
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const artworkId = searchParams.get("artworkId")

    if (!artworkId) {
      return NextResponse.json(
        { error: "artworkId is required" },
        { status: 400 }
      )
    }

    const critiques = await prisma.critique.findMany({
      where: { artworkId },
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
            likes: true,
            evaluations: true,
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    })

    return NextResponse.json(critiques)
  } catch (error) {
    console.error("Critiques fetch error:", error)
    return NextResponse.json(
      { error: "Failed to fetch critiques" },
      { status: 500 }
    )
  }
}
