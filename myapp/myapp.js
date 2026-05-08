const express = require('express')
const path = require('path')
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const app = express()

app.use(express.json())

const dbPath = path.join(__dirname, 'cricketMatchDetails.db')
let db = null

const initializeDB = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log(`Server running at http://localhost:3000`)
    })
  } catch (e) {
    console.log('DB Error:', e.message)
    process.exit(1)
  }
}

initializeDB()

app.get('/players/', async (req, res) => {
  const query = `SELECT player_id as playerId, player_name as playerName FROM player_details ORDER BY player_id;`
  const dbFunction = await db.all(query)
  res.send(dbFunction)
})

app.get('/players/:playerId/', async (req, res) => {
  const {playerId} = req.params
  const query = `SELECT player_id as playerId, player_name as playerName FROM player_details WHERE player_id = ${playerId};`
  const dbFunction = await db.get(query)
  res.send(dbFunction)
})

app.put('/players/:playerId/', async (req, res) => {
  const {playerId} = req.params
  const {playerName} = req.body
  const query = `UPDATE player_details SET player_name = '${playerName}' WHERE player_id = ${playerId};`
  await db.run(query)
  res.send('Player Details Updated')
})

app.get('/matches/:matchId/', async (req, res) => {
  const {matchId} = req.params
  const query = `SELECT match_id as matchId, match, year FROM match_details WHERE match_id = ${matchId};`
  const dbFunction = await db.get(query)
  res.send(dbFunction)
})

app.get('/players/:playerId/matches', async (req, res) => {
  const {playerId} = req.params
  const query = `
  SELECT match_details.match_id as matchId, match_details.match, match_details.year 
  FROM match_details 
  INNER JOIN player_match_score ON match_details.match_id = player_match_score.match_id
  WHERE player_match_score.player_id = ${playerId};`
  const dbFunction = await db.all(query)
  res.send(dbFunction)
})

app.get('/matches/:matchId/players', async (req, res) => {
  const {matchId} = req.params
  const query = `
  SELECT player_details.player_id as playerId, player_details.player_name as playerName 
  FROM player_details 
  INNER JOIN player_match_score ON player_details.player_id = player_match_score.player_id
  WHERE player_match_score.match_id = ${matchId};`
  const dbFunction = await db.all(query)
  res.send(dbFunction)
})

app.get('/players/:playerId/playerScores', async (req, res) => {
  const {playerId} = req.params
  const query = `
  SELECT player_details.player_id as playerId, player_details.player_name as playerName,
  SUM(player_match_score.score) as totalScore,
  SUM(player_match_score.fours) as totalFours,
  SUM(player_match_score.sixes) as totalSixes
  FROM player_details 
  INNER JOIN player_match_score ON player_details.player_id = player_match_score.player_id
  WHERE player_details.player_id = ${playerId};`
  const dbFunction = await db.get(query)
  res.send(dbFunction)
})

module.exports = app