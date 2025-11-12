
### Prerequisites

- Node.js (v14 or higher)
- npm

### Installation & Setup

1. Clone and navigate to the project:
```bash
git clone https://github.com/TanyaSahdeo22/Tanya-SummAI.git
cd Tanya-SummAI
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The app will open at [http://localhost:3000]


## Backend Requirements

The frontend expects a backend API running on `http://localhost:8000` with:
- REST endpoints for file operations (`/files`)
- WebSocket server for real-time collaboration


## How to Use

1. Enter your username when the app starts
2. Create a new BPMN file or open an existing one
3. Click "Request Lock" to edit
4. Make changes to the diagram
5. Release the lock when done
6. Changes sync in real-time to all connected users
