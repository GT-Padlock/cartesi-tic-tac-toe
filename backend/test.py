import unittest
from dapp import GAME_MOVE_RESULT, handle_game_create, games, calc_game_id, handle_game_move

player0 = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266".lower()
player1 = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8".lower()
player2 = "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC".lower()


class TestHandleAdvance(unittest.TestCase):

    def setUp(self):
        game_id = calc_game_id(player1, player2)
        games[game_id] = {
            "turn_count": 7,
            "player_turn": player1,
            "board": [
                "X", "O", " ",
                "O", "X", " ",
                "O", "X", " "
            ]
        }

        game_id = calc_game_id(player0, player2)
        games[game_id] = {
            "turn_count": 9,
            "player_turn": player0,
            "board": [
                "X", "O", " ",
                "O", "X", "X",
                "O", "X", "O"
            ]
        }

    def test_handle_game_create(self):
        player = player0
        payload = {
            "op": "create",
            "opponent": player1,
            "move": 5 # center of the board
        }
        handle_game_create(player, payload)
        game_id = calc_game_id(player0, player1)
        game = games.get(game_id)

        self.assertTrue(games is not None)
        self.assertEqual(game["board"][5], "X")
        self.assertEqual(game["turn_count"], 2)
        self.assertEqual(game["player_turn"], player1)
    
    def test_handle_game_move0(self):
        player = player1
        game_id = calc_game_id(player1, player2)
        payload = {
            "op": "move",
            "game_id": game_id,
            "move": 5
        }

        result = handle_game_move(player, payload)
        self.assertEqual(result, GAME_MOVE_RESULT.NEXT_TURN)

        expected_board = [
            "X", "O", " ",
            "O", "X", "X",
            "O", "X", " "
        ]
        self.assertListEqual(games[game_id]["board"], expected_board)

    # win move
    def test_handle_game_move1(self):
        player = player1
        game_id = calc_game_id(player1, player2)
        payload = {
            "op": "move",
            "game_id": game_id,
            "move": 8
        }

        result = handle_game_move(player, payload)
        self.assertEqual(result, GAME_MOVE_RESULT.WON)

        expected_board = [
            "X", "O", " ",
            "O", "X", " ",
            "O", "X", "X"
        ]
        self.assertListEqual(games[game_id]["board"], expected_board)

    # draw move
    def test_handle_game_move2(self):
        player = player0
        game_id = calc_game_id(player0, player2)
        payload = {
            "op": "move",
            "game_id": game_id,
            "move": 2
        }

        result = handle_game_move(player, payload)
        self.assertEqual(result, GAME_MOVE_RESULT.DRAW)

        expected_board = [
            "X", "O", "X",
            "O", "X", "X",
            "O", "X", "O"
        ]
        self.assertListEqual(games[game_id]["board"], expected_board)



if __name__ == '__main__':
    unittest.main()