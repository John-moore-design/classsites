import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authConfig } from "@/lib/auth/config"
import { prisma } from "@/lib/prisma/client"

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authConfig)

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const critiqueId = params.id
    const userId = (session.user as any).id

    // Check if already liked
    const existingLike = await prisma.critiqueLike.findUnique({
      where: {
        critiqueId_userId: {
          critiqueId,
          userId,
        }
      }
    })

    if (existingLike) {
      // Unlike
      await prisma.critiqueLike.delete({
        where: { id: existingLike.id }
      })
      return NextResponse.json({ liked: false })
    } else {
      // Like
      await prisma.critiqueLike.create({
        data: {
          critiqueId,
          userId,
        }
      })
      return NextResponse.json({ liked: true })
    }
  } catch (error) {
    console.error("Like error:", error)
    return NextResponse.json(
      { error: "Failed to toggle like" },
      { status: 500 }
    )
  }
}
