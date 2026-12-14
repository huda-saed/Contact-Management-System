# Contact Management System

A modern contact manager built with HTML, CSS and vanilla JavaScript. No frameworks, no build step. Data is saved in your browser with `localStorage`.

## Features
- Add, edit and delete contacts (with a confirmation before delete)
- Full name, phone, email and address
- Profile pictures (auto-cropped and resized to keep storage small)
- Favorites and categories: Family, Friends, Work
- Search by name or phone number
- Filter by category or favorites, sort A–Z or Z–A
- Total contacts counter
- Light and dark mode (remembered between visits)
- Email and phone validation
- Responsive layout with a mobile slide-out sidebar

## Run it

### Option 1: Open the file
Double-click `index.html`.

### Option 2: VS Code + Live Server
1. Install [VS Code](https://code.visualstudio.com/).
2. Install the **Live Server** extension (by Ritwick Dey).
3. Choose **File > Open Folder** and select `Contact-Management-System`.
4. Right-click `index.html` and choose **Open with Live Server**.
5. The app opens at `http://127.0.0.1:5500`.

## Upload to GitHub
```bash
cd Contact-Management-System
git init
git add .
git commit -m "Initial commit: Contact Management System"
git branch -M main
git remote add origin https://github.com/<your-username>/Contact-Management-System.git
git push -u origin main
```
Optional: in the repository, open **Settings > Pages** and deploy from `main` to host it free.

## Files
| File | Purpose |
|---|---|
| `index.html` | Page structure, forms and dialogs |
| `style.css` | Layout, themes and responsive styles |
| `script.js` | All app logic and storage |

## Notes
- Contacts live in your browser only. Clearing site data removes them.
- Phone numbers accept 7–15 digits with optional `+`, spaces, dashes and brackets.
