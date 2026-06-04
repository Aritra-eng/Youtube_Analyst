# Youtube Analyst

A full-stack YouTube video summarization app with an Express backend and a modern React/Vite dashboard.

## Frontend Stack

- React.js + Vite
- Tailwind CSS
- Axios
- React Icons
- Framer Motion

## Project Structure

```text
src/
  assets/        Static frontend assets
  components/    Reusable UI components
  hooks/         Shared React hooks
  pages/         Dashboard page composition
  services/      Axios API client
  utils/         URL validation helpers
```

The backend remains in the existing root folders:

```text
routes/
services/
controllers/
utils/
config/
middleware/
```

## Run Locally

Install dependencies:

```bash
npm install
```

Create `.env` with your backend settings, including `GROQ_API_KEY`.

Run the backend and frontend together:

```bash
npm run dev
```

Open the frontend at:

```text
http://localhost:5173
```

The backend runs on:

```text
http://localhost:5000
```

## API Connection

The frontend calls:

```http
POST /api/summarize
```

with this request body:

```json
{
  "url": "https://www.youtube.com/watch?v=VIDEO_ID"
}
```

During development, Vite proxies `/api` requests to `http://localhost:5000`.

For a deployed frontend, set:

```env
VITE_API_BASE_URL=https://your-backend-domain.com/api
```

## Useful Commands

```bash
npm run dev      # Start backend and frontend
npm run server   # Start only Express backend
npm run client   # Start only Vite frontend
npm run build    # Build frontend for production
npm run preview  # Preview production frontend build
```
