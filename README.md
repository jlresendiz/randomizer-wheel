# Randomizer Wheel

A full-stack application that randomly picks a winner from a list of participants. Features a FastAPI backend and a single-page HTML/CSS/JS frontend with a colorful spinning wheel animation.

## Project Structure

```
randomizer-wheel/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── randomizer.py
│   │   └── schemas.py
│   ├── test/
│   │   ├── __init__.py
│   │   ├── test_main.py
│   │   └── test_randomizer.py
│   └── pyproject.toml
├── frontend/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   └── tests/
│       ├── test-runner.html
│       └── test-app.js
├── .gitignore
└── README.md
```

## Backend

FastAPI service that randomly picks a winner from a list of participants via a REST API. CORS is enabled for cross-origin requests from the frontend.

### Setup

Requires Python 3.12+ and [uv](https://docs.astral.sh/uv/).

```bash
cd backend
uv sync
```

### Run

```bash
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000
```

With hot reload:

```bash
uv run uvicorn app.main:app --reload
```

### API

#### `POST /api/pick-winner`

Randomly selects a winner from the provided participant list.

**Request:**

```json
{
    "participants": ["Alice", "Bob", "Clara"]
}
```

- `participants` (required): Non-empty array of participant names.

**Response (200):**

```json
{
    "winner": "Bob",
    "winner_index": 1,
    "participants": ["Alice", "Bob", "Clara"]
}
```

- `winner`: The randomly selected participant.
- `winner_index`: Zero-based index of the winner in the participants array.
- `participants`: Echo of the original participant list.

**Response (422):**

Returned when `participants` is empty or missing.

### Tests

```bash
uv run pytest
```

## Frontend

A single-page HTML/CSS/JS application with a canvas-based spinning wheel.

### Usage

1. Make sure the backend is running on port 8000.
2. Open `frontend/index.html` in your browser, or serve it locally:

   ```bash
   # Using Python
   python -m http.server 5500 --directory frontend

   # Or open the file directly
   ```

3. Enter participant names and click "Add" (or press Enter).
4. Remove participants by clicking the X next to their name.
5. Click **SPIN THE WHEEL** to randomly select a winner.
6. The wheel animates and the winner is displayed with a celebration effect.

### Architecture

- `index.html` — Semantic HTML structure with three-panel layout.
- `styles.css` — All styling: responsive CSS Grid, dark theme, animations, wheel/result styling.
- `app.js` — Vanilla JavaScript: canvas wheel drawing, spin animation engine, API client with timeout, participant management, error handling.

### Tests

Open `frontend/tests/test-runner.html` in a browser to run the QUnit test suite.

```bash
# Or serve the tests directory and open in browser
python -m http.server 5500 --directory frontend/tests
```
