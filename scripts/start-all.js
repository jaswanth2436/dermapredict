const { spawn } = require('child_process')
const path = require('path')

const nodeExecutable = process.execPath
const rootDir = path.resolve(__dirname, '..')

const processes = [
  { name: 'api-server', command: nodeExecutable, args: [path.join(rootDir, 'server', 'server.js')] },
  { name: 'frontend', command: nodeExecutable, args: [path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js'), '--host', '0.0.0.0', '--port', '5173'] }
]

function startProcess({ name, command, args }) {
  const child = spawn(command, args, {
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: false,
    env: process.env
  })

  child.stdout.on('data', (chunk) => process.stdout.write(`[${name}] ${chunk}`))
  child.stderr.on('data', (chunk) => process.stderr.write(`[${name}] ${chunk}`))

  child.on('exit', (code) => {
    if (code !== 0) {
      console.error(`[${name}] exited with code ${code}`)
      shutdown(code || 1)
    }
  })

  return child
}

const children = processes.map(startProcess)
let shuttingDown = false

function shutdown(code = 0) {
  if (shuttingDown) return
  shuttingDown = true
  for (const child of children) {
    if (!child.killed) {
      child.kill()
    }
  }
  process.exit(code)
}

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))

console.log('Starting DermaPredict API server and frontend...')
