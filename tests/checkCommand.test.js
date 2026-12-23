/*
Copyright 2022 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/

const { afterEach, beforeEach, describe, expect, it } = require('@jest/globals')
const { spawnSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

describe('tv run-checks', () => {
  let template
  const run = (...args) => spawnSync(process.execPath, [
    path.join(__dirname, '../src/index.js'), 'run-checks', template, ...args
  ], { encoding: 'utf8' })

  beforeEach(() => {
    template = fs.mkdtempSync(path.join(os.tmpdir(), 'tv-'))
    fs.copyFileSync(path.join(__dirname, 'fixtures/install-valid.yaml'), path.join(template, 'install.yml'))
    fs.copyFileSync(path.join(__dirname, 'fixtures/package-valid.json'), path.join(template, 'package.json'))
  })

  afterEach(() => {
    fs.rmSync(template, { recursive: true, force: true })
  })

  it('reports the total when all checks pass', () => {
    const { status, stdout } = run()
    expect(status).toBe(0)
    expect(stdout).toContain('2 of 2 tests passed.')
  })

  it('includes passed checks in the total when one fails', () => {
    fs.copyFileSync(path.join(__dirname, 'fixtures/package-invalid.json'), path.join(template, 'package.json'))
    const { status, stdout } = run()
    expect(status).toBe(1)
    expect(stdout).toContain('1 of 2 tests failed.')
  })
})
