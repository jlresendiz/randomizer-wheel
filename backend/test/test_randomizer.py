import random

import pytest

from app.randomizer import pick_winner


class TestPickWinner:
    def test_winner_is_in_participants(self):
        participants = ["Alice", "Bob", "Clara"]
        index, winner = pick_winner(participants)
        assert winner in participants

    def test_index_is_valid(self):
        participants = ["Alice", "Bob", "Clara"]
        index, winner = pick_winner(participants)
        assert 0 <= index < len(participants)

    def test_index_matches_winner(self):
        participants = ["Alice", "Bob", "Clara"]
        index, winner = pick_winner(participants)
        assert participants[index] == winner

    def test_single_participant(self):
        index, winner = pick_winner(["Solo"])
        assert winner == "Solo"
        assert index == 0

    def test_empty_list_raises_value_error(self):
        with pytest.raises(ValueError, match="empty"):
            pick_winner([])

    def test_randomness_over_many_trials(self):
        participants = ["Alice", "Bob", "Clara", "Diana", "Eve"]
        winners = set()
        for _ in range(100):
            _, winner = pick_winner(participants)
            winners.add(winner)
        assert winners == set(participants)

    def test_deterministic_with_seed(self):
        random.seed(42)
        index_1, winner_1 = pick_winner(["Alice", "Bob", "Clara"])
        random.seed(42)
        index_2, winner_2 = pick_winner(["Alice", "Bob", "Clara"])
        assert index_1 == index_2
        assert winner_1 == winner_2
