import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getUsers, userQuerySchema } from "@/utils/users";

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
      return NextResponse.json({ error: "Please sign in" }, { status: 401 });
    }
    if (session.user.role !== "admin") {
      return NextResponse.json({ error: "Admins only" }, { status: 403 });
    }

    const query = userQuerySchema.parse(
      Object.fromEntries(request.nextUrl.searchParams),
    );
    const { users, total } = await getUsers(query);

    return NextResponse.json({
      users,
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit),
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 },
    );
  }
}
