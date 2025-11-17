import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma/client"

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const artwork = await prisma.artwork.findUnique({
      where: { id: params.id },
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
      }
    })

    if (!artwork) {
      return NextResponse.json(
        { error: "Artwork not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(artwork)
  } catch (error) {
    console.error("Artwork fetch error:", error)
    return NextResponse.json(
      { error: "Failed to fetch artwork" },
      { status: 500 }
    )
  }
}
