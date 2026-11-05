# INF4001N Entrance Exam - Geopolitics Game

## Overview
This is a single-player, web-based grand strategy game inspired by Risk. The player takes control of a nation and battles against 9 Non-Player Characters (NPCs) to conquer all 10 countries on the board. The game features dynamic AI-driven battle commentary, player authentication, cloud database saving/loading, and a diplomacy system.

## Tech Stack
*   **Frontend:** HTML5, CSS3, Vanilla JavaScript
*   **Backend / Database:** Firebase (Firestore - NoSQL)
*   **Authentication:** Firebase Auth (Email/Password)
*   **AI Integration:** Google Gemini API (for dynamic battle commentary)
*   **Hosting:** Firebase Hosting

## Features Implemented
*   **Core Game Loop:** Turn-based mechanics, dice rolling, combat resolution, troop reinforcement, and win conditions.
*   **AI Integration:** LLM generates dynamic, cinematic war commentary for every battle.
*   **Authentication:** Secure user login and signup via Firebase Auth.
*   **Cloud Database:** Game state and analytics are saved to and loaded from Firebase Firestore. Tied to the user's unique ID.
*   **Diplomacy:** Players can propose a truce to NPCs, preventing attacks for 3 rounds.
*   **Analytics & History:** A "War Room" dashboard showing current stats (Territories, Troops, Battles Fought) and a scrollable history of the game.
*   **Responsive UI:** A clean, modern interface that adapts to different screen sizes with custom modals and toast notifications.

## How to Run the Application Locally
*(Note: You do not need to run this locally if you are using the deployed URL)*

1. Ensure you have **Node.js** installed on your computer.
2. Open the project folder in **Visual Studio Code**.
3. Open the terminal and run: `npm install -g live-server` (if you don't have it).
4. Run the command: `live-server` in the terminal.
5. The game will open in your default browser at `http://127.0.0.1:8080`.

## Database Access
To view the NoSQL database structure (Firestore), please use the following Firebase project:
*   **Project ID:** `geopolitics-game-3d3d1`
*   **Access Granted:** The markers (ammarcanani@gmail.com, mc.tanner@uct.ac.za, ridewaan.hanslo@uct.ac.za) have been added as Editors in the Firebase Console.

## How to Play
1. Sign up for a new account or log in.
2. The game will randomly assign you a starting country and take turns first.
3. On your turn, you can:
   *   Click one of your countries (green) and then an enemy country (red) to attack.
   *   Click "Propose Truce" to attempt diplomacy.
   *   Click "Skip Turn" to pass.
4. In the second round onwards, you receive 2 troops per owned country. 
5. Conquer all 10 countries to win!

## AI Commentary Note
The AI commentary uses the Google Gemini API. If the Google servers are experiencing high traffic (503 Error), the game will gracefully fall back to a random dramatic war phrase so gameplay is never interrupted.