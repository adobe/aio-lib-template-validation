const { spawnSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

it('prints the file diagnostic from JSON when package.json cannot be parsed', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'template-diagnostic-'))
  try {
    fs.copyFileSync(path.join(__dirname, 'fixtures/install-valid.yaml'), path.join(dir, 'install.yml'))
    fs.writeFileSync(path.join(dir, 'package.json'), '{')
    const args = [path.join(__dirname, '../src/index.js'), 'run-checks', dir]
    const text = spawnSync(process.execPath, args, { encoding: 'utf8' })
    const json = spawnSync(process.execPath, [...args, '--json'], { encoding: 'utf8' })
    expect(text.status).toBe(1)
    expect(json.status).toBe(1)
    const message = 'package.json file not found or is invalid'
    expect(JSON.parse(json.stdout).failures[0].errors).toEqual([message])
    expect(text.stdout).toContain('Error: ' + message)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})
