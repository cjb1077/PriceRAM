import Parse from 'parse'

const appId = import.meta.env.VITE_PARSE_APP_ID
const jsKey = import.meta.env.VITE_PARSE_JS_KEY
const serverUrl = import.meta.env.VITE_PARSE_SERVER_URL

Parse.initialize(appId, jsKey)
Parse.serverURL = serverUrl

// Fix: Parse SDK v5 tries to attach an Installation ID to every request
// but the Installation controller is not set up in browser environments.
// Provide a no-op controller to prevent the crash.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
;(Parse.CoreManager as any).set('INSTALLATION_CONTROLLER', {
  currentInstallationId: async () => '',
  updateInstallationOnDisk: async () => {},
  installationId: async () => '',
})

export default Parse
