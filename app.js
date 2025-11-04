const express = require('express')
const path = require('path')
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const app = express()
app.use(express.json())
const dbPath = path.join(__dirname, 'cricketMatchDetails.db')
let db = null

const initalizeDbAndServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log('Server Running at http://localhost:3000/')
    })
  } catch (e) {
    console.log(`DB Error: ${e.message}`)
    process.exit(1)
  }
}
initalizeDbAndServer()

//api 1
const convertSnakeCaseToCamelCase = dbObject => {
  return {
    playerId: dbObject.player_id,
    playerName: dbObject.player_name,
  }
}
app.get('/players/', async (request, response) => {
  const listOfAllPlayers = `
  SELECT * FROM player_details 
  ORDER by player_id;`
  const getPlayersArray = await db.all(listOfAllPlayers)
  response.send(
    getPlayersArray.map(eachPlayer => convertSnakeCaseToCamelCase(eachPlayer)),
  )
})

//api 2
app.get('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const getPlayerByIdQuery = `
  SELECT * FROM player_details 
  WHERE 
  player_id = ${playerId};`
  getPlayerById = await db.get(getPlayerByIdQuery)
  const {player_id, player_name} = getPlayerById
  const dbResponse = {
    playerId: player_id,
    playerName: player_name,
  }
  response.send(dbResponse)
})

//api 3
app.put('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const httpbody = request.body
  const {playerName} = httpbody
  const updatePlayerQuery = `
  UPDATE player_details
  SET player_name = '${playerName}'
  WHERE player_id = ${playerId};`
  const updatePlayer = await db.run(updatePlayerQuery)
  response.send('Player Details Updated')
})

//api 4
app.get('/matches/:matchId/', async (request, response) => {
  const {matchId} = request.params
  const getmatchDetailsByIdQuery = `
  SELECT * FROM match_details
  WHERE 
  match_id = ${matchId};`
  getmatchDetails = await db.get(getmatchDetailsByIdQuery)
  const {match_id, match, year} = getmatchDetails
  const dbResponse = {
    matchId: match_id,
    match: match,
    year: year,
  }
  response.send(dbResponse)
})

//api 5
const convertSnakeCaseToCamelCaseAPI5 = dbObject => {
  return {
    matchId: dbObject.match_id,
    match: dbObject.match,
    year: dbObject.year,
  }
}
app.get('/players/:playerId/matches', async (request, response) => {
  const {playerId} = request.params
  const getmatchesOfaPlayerQuery = `
  SELECT * FROM match_details
  NATURAL JOIN player_match_score
  WHERE 
  player_id = ${playerId};`
  const getmatchesOfaPlayer = await db.all(getmatchesOfaPlayerQuery)
  response.send(
    getmatchesOfaPlayer.map(eachPlayer =>
      convertSnakeCaseToCamelCaseAPI5(eachPlayer),
    ),
  )
})

//api 6
const convertSnakeCaseToCamelCaseAPI6 = dbObject => {
  return {
    playerId: dbObject.player_id,
    playerName: dbObject.player_name,
  }
}
app.get('/matches/:matchId/players', async (request, response) => {
  const {matchId} = request.params
  const getPlayerOfSpecificMatchQuery = `
  SELECT * FROM player_details
  NATURAL JOIN player_match_score
  WHERE 
  match_id = ${matchId};`
  const getPlayerOfSpecificMatch = await db.all(getPlayerOfSpecificMatchQuery)
  response.send(
    getPlayerOfSpecificMatch.map(eachPlayer =>
      convertSnakeCaseToCamelCaseAPI6(eachPlayer),
    ),
  )
})

//api 7
app.get('/players/:playerId/playerScores', async (request, response) => {
  const {playerId} = request.params
  const getstatsQuery = `
  SELECT
    player_details.player_id AS playerId,
    player_details.player_name AS playerName,
    SUM(player_match_score.score) AS totalScore,
    SUM(fours) AS totalFours,
    SUM(sixes) AS totalSixes FROM 
    player_details INNER JOIN player_match_score ON
    player_details.player_id = player_match_score.player_id
    WHERE player_details.player_id = ${playerId};
    `
  const getscores = await db.get(getstatsQuery)
  response.send(getscores)
});

module.exports = app;
