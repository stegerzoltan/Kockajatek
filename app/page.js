// app/page.js
"use client"; 

import { useState } from 'react';

export default function Home() {
  const [gameState, setGameState] = useState(null);
  const [player1Name, setPlayer1Name] = useState("Peti"); 
  const [player2Name, setPlayer2Name] = useState("Kati"); 
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleCreateGame = async () => {
    setError(null);
    setIsLoading(true);
    if (!player1Name || !player2Name) {
      setError("Mindkét játékos nevét meg kell adni!");
      setIsLoading(false);
      return;
    }
    try {
      const response = await fetch('/api/game/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          player1Name: player1Name,
          player2Name: player2Name
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Hiba történt');
      setGameState(data);
    } catch (err) {
      setError(err.message);
    }
    setIsLoading(false);
  };

  const handleAction = async (actionType) => {
    if (!gameState || isLoading) return; 
    setError(null);
    setIsLoading(true);
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    try {
      const response = await fetch(`/api/game/${gameState.gameId}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actionType: actionType,
          playerId: currentPlayer.id 
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Ismeretlen hiba');
      setGameState(data);
    } catch (err) {
      setError(err.message);
    }
    setIsLoading(false);
  };

  // --- LOBBY NÉZET (Reszponzív) ---
  if (!gameState) {
    return (
      // VÁLTOZÁS: p-12 -> p-4 (mobilon) és md:p-12 (gépen)
      <main className="flex min-h-screen flex-col items-center p-4 md:p-12 bg-gray-900 text-white">
        {/* VÁLTOZÁS: text-4xl -> text-3xl (mobilon) és md:text-4xl (gépen) */}
        <h1 className="text-3xl md:text-4xl font-bold mb-8 text-center">Kockajáték</h1>
        
        {/* VÁLTOZÁS: w-full -> w-11/12 (mobilon), hogy ne érjen a széléig */}
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg w-11/12 max-w-md">
          <h2 className="text-2xl mb-4">Új Játék Létrehozása</h2>
          
          {error && (
            <div className="bg-red-600 p-3 rounded-lg mb-4 text-center font-bold">
              {error}
            </div>
          )}
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-300 mb-1">1. Játékos</label>
            <input 
              type="text" 
              value={player1Name} 
              onChange={(e) => setPlayer1Name(e.target.value)}
              className="text-black p-2 rounded w-full"
            />
          </div>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-1">2. Játékos</label>
            <input 
              type="text" 
              value={player2Name} 
              onChange={(e) => setPlayer2Name(e.target.value)}
              className="text-black p-2 rounded w-full"
            />
          </div>
          
          <button 
            onClick={handleCreateGame}
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 p-3 rounded font-bold disabled:bg-gray-500"
          >
            {isLoading ? "Töltés..." : "Kétjátékos Játék Indítása!"}
          </button>
        </div>
      </main>
    );
  }

  // --- JÁTÉK NÉZET (Reszponzív) ---
  const currentPlayer = gameState.players[gameState.currentPlayerIndex];

  return (
    // VÁLTOZÁS: p-12 -> p-4 (mobilon) és md:p-12 (gépen)
    <main className="flex min-h-screen flex-col items-center p-4 md:p-12 bg-gray-900 text-white">
      {/* VÁLTOZÁS: text-4xl -> text-3xl (mobilon) és md:text-4xl (gépen) */}
      <h1 className="text-3xl md:text-4xl font-bold mb-4 text-center">Kockajáték</h1>
      <p className="text-lg text-gray-400 mb-8">Cél: 50 pont</p>
      
      {error && ( <div className="bg-red-600 p-3 rounded-lg my-4 text-center font-bold w-11/12 max-w-4xl"> Hiba: {error} </div> )}
      {gameState.status === 'finished' && ( <div className="bg-green-600 p-4 rounded-lg mb-6 text-center text-2xl font-bold w-11/12 max-w-4xl"> JÁTÉK VÉGE! A győztes: {currentPlayer.name} </div> )}
      
      {/* VÁLTOZÁS: w-full -> w-11/12 (ne érjen a széléig), p-6 -> p-4 (mobilon) sm:p-6 (kis gépen) */}
      <div className="w-11/12 max-w-4xl bg-gray-800 p-4 sm:p-6 rounded-lg shadow-lg">
        
        <h2 className="text-2xl mb-4">Pontszámok (ID: {gameState.gameId})</h2>
        <ul>
          {gameState.players.map(player => (
            <li 
              key={player.id} 
              className={`p-3 rounded mb-2 ${
                player.id === currentPlayer.id ? 'bg-blue-900' : 'bg-gray-700'
              }`}
            >
              <span className="font-bold text-lg">{player.name}</span>
              <span className="text-yellow-400 ml-4">{player.totalScore} pont</span>
            </li>
          ))}
        </ul>
        
        <hr className="my-6 border-gray-600" />

        <div className="text-center mb-6">
          <h3 className="text-xl mb-2">{currentPlayer.name} van soron!</h3>
          {/* VÁLTOZÁS: text-6xl -> text-5xl (mobilon) sm:text-6xl (gépen) */}
          <div className="text-5xl sm:text-6xl font-bold text-yellow-400"> {gameState.currentTurnScore} </div>
          <div className="text-gray-400">pont ebben a körben</div>
        </div>
        
        {/* VÁLTOZÁS: grid-cols-2 -> grid-cols-1 (mobilon) sm:grid-cols-2 (gépen) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button onClick={() => handleAction('ROLL_DICE')} disabled={isLoading || gameState.status === 'finished'} className="bg-green-600 hover:bg-green-700 p-4 rounded font-bold disabled:bg-gray-500 text-lg"> 🎲 Dobás </button>
          <button onClick={() => handleAction('HOLD_TURN')} disabled={isLoading || gameState.status === 'finished' || gameState.currentTurnScore === 0} className="bg-yellow-600 hover:bg-yellow-700 p-4 rounded font-bold disabled:bg-gray-500 text-lg"> ✋ Megtartom </button>
        </div>
        
        <h4 className="text-lg mt-6 mb-2">Játéknapló:</h4>
        <pre className="bg-gray-900 p-4 rounded h-40 overflow-y-scroll text-sm"> {gameState.log.join('\n')} </pre>
      </div>
    </main>
  );
}