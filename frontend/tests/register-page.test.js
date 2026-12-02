import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createServer } from 'vite'

test('invalid basic registration info stays on the current step when toast returns an id', async () => {
  const vite = await createServer({
    configFile: './vite.config.js',
    server: { middlewareMode: true },
    appType: 'custom',
  })

  try {
    const { validateBasicInfo } = await vite.ssrLoadModule('/src/pages/auth/RegisterPage.jsx')
    const errors = []
    const showError = message => {
      errors.push(message)
      return 'toast-id'
    }

    assert.equal(validateBasicInfo({
      full_name: '',
      email: '',
      phone: '',
      password: '',
      confirm_password: '',
    }, showError), false)
    assert.deepEqual(errors, ['Please fill in all required fields'])

    const validForm = {
      full_name: 'Test Student',
      email: 'student@example.edu',
      phone: '9876543210',
      password: 'secure1',
      confirm_password: 'secure1',
    }

    assert.equal(validateBasicInfo({ ...validForm, phone: ' ' }, showError), false)
    assert.equal(validateBasicInfo({ ...validForm, confirm_password: '' }, showError), false)
    assert.equal(validateBasicInfo({ ...validForm, email: 'not-an-email' }, showError), false)
    assert.equal(validateBasicInfo({ ...validForm, password: 'short' }, showError), false)
    assert.equal(validateBasicInfo({ ...validForm, confirm_password: 'different' }, showError), false)
    assert.equal(validateBasicInfo(validForm, showError), true)
  } finally {
    await vite.close()
  }
})
