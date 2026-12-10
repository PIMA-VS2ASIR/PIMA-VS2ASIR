const { setWorldConstructor, Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
const { chromium } = require('playwright');
const mariadb = require('mariadb');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

// Aumentamos el tiempo de espera por si OSRM o WordPress tardan en cargar
setDefaultTimeout(30 * 1000);

class CustomWorld {
  constructor() {
    this.browser = null;
    this.context = null;
    this.page = null;
    this.baseUrl = 'http://127.0.0.1:8080';
  }

  async openBrowser() {
    // Pon headless: false si quieres ver en pantalla cómo se ejecuta el test
    this.browser = await chromium.launch({ headless: false, slowMo: 300 });
    this.context = await this.browser.newContext();
    this.page = await this.context.newPage();
  }

  async closeBrowser() {
    if (this.browser) {
      await this.browser.close();
    }
  }

  // Método opcional para consultar MariaDB (requiere puerto 3306:3306 en compose.yaml)
  async queryDb(sql, params = []) {
    const conn = await mariadb.createConnection({
      host: '127.0.0.1',
      port: 3306,
      user: 'rutasuser',
      password: process.env.DB_PASSWORD,
      database: 'toledorutas'
    });
    try {
      return await conn.query(sql, params);
    } finally {
      await conn.end();
    }
  }
}

setWorldConstructor(CustomWorld);

Before(async function () {
  await this.openBrowser();
});

After(async function () {
  await this.closeBrowser();
});
