# Randomizer Wheel

FastAPI service that randomly picks a winner from a list of participants.

## Setup

Requires Python 3.12+ and [uv](https://docs.astral.sh/uv/).

```bash
cd backend
uv sync
```

## Run

```bash
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000
```

```bash
uv run uvicorn app.main:app --reload
```


## API

### `POST /api/pick-winner`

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

## Tests

```bash
uv run pytest
```
