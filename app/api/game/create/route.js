import { createGame } from "@/lib/gameStore";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    // Kérés törzsének beolvasása
    const body = await request.json();
    const { player1Name, player2Name } = body;

    if (!player1Name || !player2Name) {
      return NextResponse.json(
        { error: "Mindkét játékos nevét meg kell adni" },
        { status: 400 }
      );
    }

    // Új játék létrehozása
    const newGame = createGame(player1Name, player2Name);

    return NextResponse.json(newGame, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Hiba történt a játék létrehozása közben" },
      { status: 500 }
    );
  }
}
