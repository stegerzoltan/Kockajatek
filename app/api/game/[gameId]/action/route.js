import { getGame, saveGame } from "@/lib/gameStore";
import { NextResponse } from "next/server";

function processAction(gameState, action) {
  const { actionType, playerId } = action;

  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  if (currentPlayer.id !== playerId) {
    throw new Error("Nem te vagy soron!");
  }

  switch (actionType) {
    case "ROLL_DICE":
      // Dobjunk egy 6 oldalú kockával
      const roll = Math.floor(Math.random() * 6) + 1;

      if (roll === 1) {
        // Ha 1-est dobtál, buktad a kör pontjait
        gameState.currentTurnScore = 0;
        gameState.log.push(`${currentPlayer.name} 1-EST DOBOTT! Bukta a kört.`);

        // Következő játékos jön (ez az 'END_TURN' logikája)
        gameState.currentPlayerIndex =
          (gameState.currentPlayerIndex + 1) % gameState.players.length;
        const nextPlayer = gameState.players[gameState.currentPlayerIndex];
        gameState.log.push(`Most ${nextPlayer.name} van soron.`);
      } else {
        // Ha 2-6 között dobtál, add hozzá a pontot
        gameState.currentTurnScore += roll;
        gameState.log.push(
          `${currentPlayer.name} dobott egy ${roll}-t. (Körben: ${gameState.currentTurnScore})`
        );
      }
      break;

    case "HOLD_TURN":
      // A játékos megtartja a pontjait
      currentPlayer.totalScore += gameState.currentTurnScore;
      gameState.log.push(
        `${currentPlayer.name} megtartja a pontjait (${gameState.currentTurnScore}). Új összpontszám: ${currentPlayer.totalScore}`
      );

      // Reseteljük a kör pontszámát
      gameState.currentTurnScore = 0;

      // Győzelem ellenőrzése
      if (currentPlayer.totalScore >= gameState.gameSettings.targetScore) {
        gameState.status = "finished";
        gameState.log.push(`*** ${currentPlayer.name} GYŐZÖTT! ***`);
      } else {
        // Ha nincs győzelem, jöhet a következő játékos
        gameState.currentPlayerIndex =
          (gameState.currentPlayerIndex + 1) % gameState.players.length;
        const nextPlayer = gameState.players[gameState.currentPlayerIndex];
        gameState.log.push(`Most ${nextPlayer.name} van soron.`);
      }
      break;

    default:
      throw new Error("Ismeretlen akció típus.");
  }

  return gameState;
}

export async function POST(request, context) {
  try {
    const params = await context.params;
    const { gameId } = params;

    const action = await request.json();

    let currentGame = getGame(gameId);
    if (!currentGame) {
      return NextResponse.json(
        { error: "Játék nem található" },
        { status: 404 }
      );
    }

    if (currentGame.status === "finished") {
      return NextResponse.json(
        { error: "Ez a játék már befejeződött." },
        { status: 400 }
      );
    }

    const updatedGame = processAction(currentGame, action);

    saveGame(gameId, updatedGame);

    return NextResponse.json(updatedGame);
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Ismeretlen szerver hiba";
    return NextResponse.json({ error: errorMessage }, { status: 400 });
  }
}
