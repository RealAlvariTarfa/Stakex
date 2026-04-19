import WebSocket from 'ws'

const WS_PORT = 3001
const wss = new WebSocket.Server({ port: WS_PORT })

// WebSocket connections
const clients: WebSocket[] = []

wss.on('connection', (ws) => {
  console.log('Client connected')
  clients.push(ws)
  ws.on('close', () => {
    const index = clients.indexOf(ws)
    if (index > -1) clients.splice(index, 1)
  })
})

export function broadcast(data: any) {
  clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(data))
    }
  })
}

console.log(`WebSocket server running on port ${WS_PORT}`)