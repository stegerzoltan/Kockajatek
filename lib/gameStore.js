const games = new Map();

export function getGame(gameId) {
  return games.get(gameId);
}

export function saveGame(gameId, gameState) {
  games.set(gameId, gameState);
}

export function createGame(player1Name, player2Name) {
  const gameId = Math.random().toString(36).substring(2, 11);

  const newGame = {
    gameId: gameId,
    status: "in_progress",
    players: [
      {
        id: `player_1_${player1Name.toLowerCase()}`,
        name: player1Name,
        totalScore: 0,
      },
      {
        id: `player_2_${player2Name.toLowerCase()}`,
        name: player2Name,
        totalScore: 0,
      },
    ],
    currentPlayerIndex: 0,
    currentTurnScore: 0,
    gameSettings: {
      targetScore: 50,
    },
    log: [
      `${player1Name} és ${player2Name} létrehozta a játékot.`,
      `Most ${player1Name} van soron.`,
    ],
  };

  saveGame(gameId, newGame);
  return newGame;
}
