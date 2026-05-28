import random


def pick_winner(participants: list[str]) -> tuple[int, str]:
    if not participants:
        raise ValueError("participants list must not be empty")
    index = random.randint(0, len(participants) - 1)
    return index, participants[index]
