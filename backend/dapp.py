from enum import Enum
import json
from os import environ
import logging
import requests

logging.basicConfig(level="INFO")
logger = logging.getLogger(__name__)

rollup_server = environ["ROLLUP_HTTP_SERVER_URL"]
logger.info(f"HTTP rollup_server url is {rollup_server}")

class GAME_MOVE_RESULT(Enum):
    WON = 1
    DRAW = 2
    NEXT_TURN = 3

WIN_COMBINATIONS = [
    [0,1,2], [3,4,5], [6,7,8],  # rows
    [0,3,6], [1,4,7], [2,5,8],  # cols
    [0,4,8], [2,4,6]            # diagonals
]

# gamekey = address1-address2
games = {} # {gamekey: {board: [], turn_count: 0, player_turn: <address>}}
player_games = {} # {player: [game_id]}

def hex2str(h):
    return bytes.fromhex(h[2:]).decode("utf-8")

def str2hex(s):
    return "0x" + s.encode("utf-8").hex()

def post(endpoint, json):
    response = requests.post(f"{rollup_server}/{endpoint}", json=json)
    logger.info(f"Received {endpoint} status {response.status_code} body {response.content}")

def game_finished(board):
    for a,b,c in WIN_COMBINATIONS:
        if board[a] == board[b] == board[c] != " ":
            return GAME_MOVE_RESULT.WON
    if " " in board:
        return GAME_MOVE_RESULT.NEXT_TURN
    
    return GAME_MOVE_RESULT.DRAW

def handle_game_create(player:str, payload:dict):
    opponent = payload.get("opponent")
    move = payload.get("move")

    if opponent is None:
        raise Exception("Error: missing 'opponent' value!")
    
    if move is None:
        raise Exception("Error: missing 'move' value!")
    
    opponent = opponent.lower()
    game_id = calc_game_id(player, opponent)

    if game_id in games:
        raise Exception("Error: game already exists!")
    
    games[game_id] = {
        "board": [" "] * 9,
        "turn_count": 1,    # make_move increments turn_count
        "player_turn": player
    }
    
    if player not in player_games:
        player_games[player] = [game_id]
    else:
        player_games[player].append(game_id)

    if opponent not in player_games:
        player_games[opponent] = [game_id]
    else:
        player_games[opponent].append(game_id)

    print(player_games)
    make_move(game_id, player, move)


def calc_game_id(addr0:str, addr1:str):
    addr0 = addr0.lower()
    addr1 = addr1.lower()

    if addr0 < addr1:
        return f"{addr0}-{addr1}"

    return f"{addr1}-{addr0}"


def make_move(game_id:str, player:str, move:int):
    game = games.get(game_id)

    if not game:
        raise Exception(f"Error: game {game_id} not found!")
    
    if game["player_turn"].lower() != player.lower():
        raise Exception(f"Error: not player {player} turn!")
    
    if not (move >= 0 and move <= 8):
        raise Exception(f"Error: invalid move '{move}'!")
    
    if game["board"][move] != " ":
        raise Exception(f"Error: Invalid move, cell already filed with {game['board'][move]}!")
    
    mark = "X" if game["turn_count"] % 2 != 0 else "O"
    game["board"][move] = mark
    game["turn_count"] += 1
    players = game_id.split("-")
    opponent = players[0] if players[0] != player else players[1] #[item for item in players if item != player][0]
    game["player_turn"] = opponent


def handle_game_move(player:str, payload:dict):
    game_id = payload.get("game_id")
    move = payload.get("move")

    if game_id is None:
        raise Exception("Error: missing 'game_id' value!")
    if move is None:
        raise Exception("Error: missing 'move' value!")

    make_move(game_id, player, move)
    return game_finished(games[game_id]["board"])

def clear_game(game_id:str):
    del games[game_id]
    players = game_id.split("-")

    player_games[players[0]].remove(game_id)
    player_games[players[1]].remove(game_id)


def handle_advance(data):
    logger.info(f"Received advance request data {data}")

    try:
        player = data["metadata"]["msg_sender"].lower()
        payload_dict = json.loads(hex2str(data["payload"]))
        
        if (payload_dict["op"] == "create"):
            handle_game_create(player, payload_dict)
        elif (payload_dict["op"] == "move"):
            result = handle_game_move(player, payload_dict)

            if result != GAME_MOVE_RESULT.NEXT_TURN:
                notice = json.dumps({
                    "winner": player if result == GAME_MOVE_RESULT.WON else None,
                    "game_id": payload_dict["game_id"],
                    "timestamp": data["metadata"]["timestamp"]
                })
                post("notice", {"payload": str2hex(notice)})
                clear_game(payload_dict["game_id"])
        else:
            raise Exception(f"Error: Unkown op {payload_dict['op']}")

        return "accept"
    except Exception as e:
        post("report", {"payload": str2hex(str(e))})
        return "reject"


def handle_inspect(data):
    logger.info(f"Received inspect request data {data}")
    # /games
    # /games/{id}
    # /players
    # /players/{address}
    try:
        payload_str = hex2str(data["payload"])
        path = payload_str.split("/")

        if path[0] == "players":
            if len(path) == 1:
                post("report", {"payload": str2hex(json.dumps(player_games))})
            else:
                address = path[1].lower()
                res = player_games.get(address)
                if res:
                    post("report", {"payload": str2hex(json.dumps(res))})
        elif path[0] == "games":
            if len(path) == 1:
                post("report", {"payload": str2hex(json.dumps(games))})
            else:
                game_id = path[1].lower()
                res = games.get(game_id)
                if res:
                    post("report", {"payload": str2hex(json.dumps(res))})

        return "accept"
    except Exception as e:
        post("report", {"payload": str2hex(str(e))})
        return "reject"


handlers = {
    "advance_state": handle_advance,
    "inspect_state": handle_inspect,
}

finish = {"status": "accept"}

while True:
    logger.info("Sending finish")
    response = requests.post(rollup_server + "/finish", json=finish)
    logger.info(f"Received finish status {response.status_code}")
    if response.status_code == 202:
        logger.info("No pending rollup request, trying again")
    else:
        rollup_request = response.json()
        data = rollup_request["data"]
        handler = handlers[rollup_request["request_type"]]
        finish["status"] = handler(rollup_request["data"])
