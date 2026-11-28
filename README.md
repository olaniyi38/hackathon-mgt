# Hackathon Management

React app using React Router Data Mode and Vite, with Tailwind CSS and shadcn components.
See [AGENTS.md](AGENTS.md) for structure and code conventions.

## Getting Started

Requires Node 22.22 or newer (the Docker build uses Node 24).

```bash
npm install
cp .env.example .env
npm run dev
```

The app is available at `http://localhost:5173`.

## Scripts

- `npm run build` writes the static site to `dist/`.
- `npm run typecheck`, `npm run lint`, `npm test` and `npm run format:check` check the code.

## Docker

```bash
docker build --build-arg VITE_API_BASE_URL=http://localhost:8088 -t hackathon-mgt .
docker run -p 8080:8080 hackathon-mgt
```
