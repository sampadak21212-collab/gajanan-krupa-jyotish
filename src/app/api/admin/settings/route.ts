import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { updateStoreAsync } from "@/lib/store";

export async function PUT(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const updated = await updateStoreAsync((store) => {
      store.settings = {
        ...store.settings,
        ...body,
        contact: {
          ...store.settings.contact,
          ...(body.contact || {}),
        },
        social: {
          ...store.settings.social,
          ...(body.social || {}),
        },
        languages: {
          ...store.settings.languages,
          ...(body.languages || {}),
        },
      };
      return store.settings;
    });
    return NextResponse.json({ settings: updated });
  } catch {
    return NextResponse.json({ error: "Failed to save settings" }, { status: 400 });
  }
}
