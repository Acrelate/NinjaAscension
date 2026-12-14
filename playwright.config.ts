import { defineConfig } from '@playwright/test'
const baseURL = process.env.GAME_URL || 'http://127.0.0.1:4173/'
export default defineConfig({
  testDir:'./tests/browser', workers:1,
  webServer: process.env.GAME_URL ? undefined : {
    command:'npm run preview -- --host 127.0.0.1 --strictPort', url:baseURL
  },
  use: { baseURL, screenshot:'only-on-failure',
    launchOptions: { executablePath:process.env.CHROME_PATH, args:['--enable-unsafe-swiftshader'] } },
  projects:[
    {name:'desktop',use:{viewport:{width:1440,height:900}}},
    {name:'phone',use:{viewport:{width:390,height:844},hasTouch:true,isMobile:true}}
  ]
})
