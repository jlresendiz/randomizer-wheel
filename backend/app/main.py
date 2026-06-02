from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.randomizer import pick_winner
from app.schemas import PickWinnerRequest, PickWinnerResponse


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/api/pick-winner")
def handle_pick_winner(body: PickWinnerRequest) -> PickWinnerResponse:
    index, winner = pick_winner(body.participants)
    return PickWinnerResponse(
        winner=winner,
        winner_index=index,
        participants=body.participants,
    )
