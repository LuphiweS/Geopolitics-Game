Geopolitics Strategy Game
A single-player, browser-based grand strategy game inspired by Risk. The player controls a nation and competes against 9 non-player characters (NPCs) to conquer all 10 countries on the board. The game features AI-driven battle commentary, user authentication, cloud database saving and loading, and a diplomacy system.

Live demo: [insert your Firebase Hosting URL]
Code: [insert your GitHub repo URL]

Tech Stack
Frontend: HTML5, CSS3, Vanilla JavaScript

Backend / Database: Firebase Firestore (NoSQL)

Authentication: Firebase Auth (email/password)

AI Integration: Google Gemini API (dynamic battle commentary)

Hosting: Firebase Hosting

Features
Core game loop: Turn-based mechanics, dice rolling, combat resolution, troop reinforcement, and win conditions.

AI integration: An LLM generates dynamic, cinematic war commentary for every battle.

Authentication: Secure user signup and login via Firebase Auth.

Cloud database: Game state and analytics are saved to and loaded from Firebase Firestore, tied to the user's unique ID.

Diplomacy: Players can propose a truce to NPCs, preventing attacks for three rounds.

Analytics and history: A "War Room" dashboard showing current stats (territories, troops, battles fought) and a scrollable history of the game.

Responsive UI: A clean, modern interface that adapts to different screen sizes, with custom modals and toast notifications.

How to Play
Sign up for a new account or log in.

The game randomly assigns you a starting country and takes turns first.

On your turn, you can:

Click one of your countries (green), then an enemy country (red), to attack.

Click "Propose Truce" to attempt diplomacy.

Click "Skip Turn" to pass.

From the second round onward, you receive 2 troops per owned country.

Conquer all 10 countries to win.

AI Commentary Note
The AI commentary uses the Google Gemini API. If Google's servers are experiencing high traffic (503 error), the game gracefully falls back to a random dramatic war phrase so gameplay is never interrupted.
