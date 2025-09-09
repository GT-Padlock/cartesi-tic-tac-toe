# Tic-Tac-Toe
A tic-tac-toe game built using Python.

## Build
``` shell
cartesi build
```

## Run
``` shell
cartesi run
```

## Inputs
These are the inputs supported by the DApp

### Advance
- Create Game
``` json
{"op": "create", "opponent": <opponent address>, "move": <tile number>}
```

- Make a move
``` json
{"op": "move", "game_id": <game id>, "move": <tile number>}
```

### Inspect
- Retrieve all ongoing matches
``` shell
curl http://localhost:8080/inspect/games
```

- Retrieve a ongoing matche using its id
``` shell
curl http://localhost:8080/inspect/games/{game_id}
```

- Retrieve all players and their ongoing matches
``` shell
curl http://localhost:8080/inspect/players
```

- Retrieve all ongoing matches of a players
``` shell
curl http://localhost:8080/inspect/players/{player_address}
```