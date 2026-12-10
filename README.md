# Sasa — Game Board Tournament Platform

Sasa is a modern web application for organizing and managing board game tournaments.  
This repository contains **only the frontend** built with **Next.js**, **TypeScript**, and **TailwindCSS**.  

## Demo mode

Sasa runs on sample data out of the box, so it needs no server. Open `/login` and pick
a demo account (student, university manager or admin). Changes are kept in the visitor's own
browser; "Reset demo data" in the account menu starts over. The mock backend lives in `src/demo`
and follows `API_CONTRACT.md`.

To use the real backend, set `NEXT_PUBLIC_DEMO_MODE=false` and `NEXT_PUBLIC_API_URL`.

---

## Features

- Create and manage board game tournaments  
- Player registration and leaderboard tracking *(UI only, no backend integration)*  
- Live scoring and match results *(planned)*  
- Responsive UI built with TailwindCSS  
- Server-side rendering and API routes powered by Next.js *(future backend integration planned)*

---

## Tech Stack

- [Next.js 14](https://nextjs.org/) — React framework with SSR/ISR  
- [TypeScript](https://www.typescriptlang.org/) — static typing  
- [TailwindCSS](https://tailwindcss.com/) — utility-first CSS  

---

## Screens & Designs

- **Figma Design:** 
- **Screenshots:**  
  - ![Homepage](public/screenshots/homepage.png)  
  - ![Tournament Dashboard Page](public/screenshots/dashboard.png)
  - ![Tournament Login Page](public/screenshots/login.png)

---

## Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/fionaveseli/sasa.git
cd sasa
```
2. Install dependencies
```
pnpm install
# or
npm install
```
3. Run the development server
```
npm run dev
Open http://localhost:3000
 with your browser.

```

## API Endpoints

See endpoint.md
 for a list of planned endpoints.
Currently, these endpoints are not connected to a backend service.

---

## License

This project is licensed under the terms of the MIT License.
See the LICENSE
 file for details.
