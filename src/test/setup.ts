import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

import { clearCache } from '../api/client.ts'

afterEach(() => {
  cleanup()
  clearCache()
  window.location.hash = ''
})
